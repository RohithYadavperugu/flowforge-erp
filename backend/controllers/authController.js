const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const googleSheetService = require('../services/googleSheetService');

// Generate Token
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'demo-secret-key', {
    expiresIn: '24h'
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      user
    }
  });
};

// Login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    // 2) Check if user exists && password is correct
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password, user.password))) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect email or password'
      });
    }

    // 2.5) Pending users CAN log in — frontend will show the PendingApprovalScreen
    // We issue a token so they are "authenticated" but the UI gates access by status
    // Only inactive (deactivated) users are hard-blocked

    if (user.status === 'inactive') {
      return res.status(401).json({
        success: false,
        error: 'Your account has been deactivated.'
      });
    }

    // 3) If everything ok, send token to client
    createSendToken(user, 200, res);
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

// Signup
exports.signup = async (req, res, next) => {
  try {
    // 0.5) Check department manager limit (Strictly 1 manager per dept)
    if (req.body.role === 'manager') {
      const managerExists = await User.findOne({
        department: req.body.department,
        role: 'manager'
      });
      if (managerExists) {
        return res.status(400).json({
          success: false,
          error: `The ${req.body.department} department already has a manager assigned.`
        });
      }
    }

    // 0.6) Check employee limit (15 employees per dept)
    if (req.body.role === 'employee' || !req.body.role) {
      const employeeCount = await User.countDocuments({
        department: req.body.department,
        role: 'employee'
      });
      if (employeeCount >= 15) {
        return res.status(400).json({
          success: false,
          error: `The ${req.body.department} department has reached its limit of 15 employees.`
        });
      }
    }

    const newUser = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || 'employee',
      department: req.body.department,
      phone: req.body.phone
    });

    // Google Sheet Logging via Webhook (Non-blocking)
    googleSheetService.appendRow({
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      action: 'User Signup',
      status: 'Success',
      date: new Date().toISOString()
    }).catch(err => console.error('Google Sheet Logging Error:', err.message));

    createSendToken(newUser, 201, res);
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// Protect Middleware
exports.protect = async (req, res, next) => {
  try {
    // 1) Getting token and check if it's there
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'You are not logged in! Please log in to get access.'
      });
    }

    // 2) Verification token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'demo-secret-key');

    // 3) Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({
        success: false,
        error: 'The user belonging to this token no longer exists.'
      });
    }

    // GRANT ACCESS TO PROTECTED ROUTE
    req.user = currentUser;
    next();
  } catch (err) {
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
};

// Role Authorization
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    // roles ['admin', 'manager']. role='employee'
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'You do not have permission to perform this action'
      });
    }
    next();
  };
};

// Update Password
exports.updatePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.comparePassword(req.body.passwordCurrent, user.password))) {
      return res.status(401).json({
        success: false,
        error: 'Your current password is wrong'
      });
    }

    user.password = req.body.password;
    await user.save();

    createSendToken(user, 200, res);
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};
