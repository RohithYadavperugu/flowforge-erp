const express = require('express');
const authController = require('../controllers/authController');
const User = require('../models/userModel');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────
// GET /api/users — All users (Admin: all, Manager: own dept employees)
// ─────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'manager') {
      // Manager sees only employees in their department
      query = { department: req.user.department, role: 'employee' };
    }
    // Admin sees everyone; no filter needed

    const users = await User.find(query).sort({ role: 1, name: 1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// GET /api/users/me — Current authenticated user's profile
// ─────────────────────────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// PATCH /api/users/:id — Update user (Admin: any, Manager: own dept only)
// ─────────────────────────────────────────────────────────────────────────
router.patch('/:id', authController.restrictTo('admin', 'manager'), async (req, res) => {
  try {
    // Prevent password changes through this route — use /auth/updateMyPassword
    delete req.body.password;

    // Manager can only update employees in their own department
    if (req.user.role === 'manager') {
      const targetUser = await User.findById(req.params.id);
      if (!targetUser || targetUser.department !== req.user.department) {
        return res.status(403).json({ success: false, error: 'Cannot update users outside your department' });
      }
      // Manager can't escalate privileges
      delete req.body.role;
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// DELETE /api/users/:id — Deactivate user (Admin only)
// ─────────────────────────────────────────────────────────────────────────
router.delete('/:id', authController.restrictTo('admin'), async (req, res) => {
  try {
    // Soft delete — set status to inactive instead of removing record
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'inactive' },
      { new: true }
    );

    if (!user) return res.status(404).json({ success: false, error: 'User not found' });

    res.json({ success: true, message: 'User deactivated', data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// PATCH /api/users/:id/approve — Approve pending user
// ─────────────────────────────────────────────────────────────────────────
router.patch('/:id/approve', authController.restrictTo('admin', 'manager'), async (req, res) => {
  try {
    const userToApprove = await User.findById(req.params.id);
    if (!userToApprove) return res.status(404).json({ success: false, error: 'User not found' });

    // Admin can approve Managers or Employees
    // Manager can ONLY approve Employees in their own department
    if (req.user.role === 'manager') {
      if (userToApprove.role !== 'employee') {
        return res.status(403).json({ success: false, error: 'Managers can only approve Employees' });
      }
      if (userToApprove.department !== req.user.department) {
        return res.status(403).json({ success: false, error: 'You can only approve users in your own department' });
      }
    }

    userToApprove.status = 'active';
    await userToApprove.save();

    res.json({ 
      success: true, 
      message: `User ${userToApprove.name} approved successfully as ${userToApprove.role}`, 
      data: userToApprove 
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
