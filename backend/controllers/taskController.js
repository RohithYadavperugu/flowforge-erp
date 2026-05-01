const Task = require('../models/taskModel');
const User = require('../models/userModel');
const sheetsService = require('../services/sheetsService');
const googleSheetService = require('../services/googleSheetService');

// ─────────────────────────────────────────────────────────────────────────
// GET /api/tasks — Get all tasks with role-based filtering
// ─────────────────────────────────────────────────────────────────────────
exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, department, assignedTo, search } = req.query;

    let query = {};

    // Apply optional filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (department) query.department = department;

    // Role-based data scoping
    if (req.user.role === 'manager') {
      // Manager sees only their department's tasks
      query.department = req.user.department;
    } else if (req.user.role === 'employee') {
      // Employee sees only their own assigned tasks
      query.assignedTo = req.user._id;
    }

    // Override assignedTo filter (admin can query by specific employee)
    if (assignedTo && req.user.role === 'admin') {
      query.assignedTo = assignedTo;
    }

    // Text search on title/description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar department')
      .populate('createdBy', 'name email role')
      .populate('history.updatedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// GET /api/tasks/:id — Get a single task by ID
// ─────────────────────────────────────────────────────────────────────────
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('history.updatedBy', 'name');

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// POST /api/tasks — Create a new task
// Triggers Google Sheets write-back (append row)
// ─────────────────────────────────────────────────────────────────────────
exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, department, deadline, priority } = req.body;

    // Validate the assigned user exists
    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return res.status(404).json({ success: false, error: 'Assigned user not found' });
    }

    // Manager can only assign tasks within their department
    if (req.user.role === 'manager' && assignedUser.department !== req.user.department) {
      return res.status(403).json({ success: false, error: 'Cannot assign task to a user in a different department' });
    }

    const newTask = await Task.create({
      title,
      description,
      department: department || req.user.department,
      assignedTo,
      createdBy: req.user._id,
      priority: priority || 'medium',
      deadline: new Date(deadline),
      history: [{
        status: 'pending',
        updatedAt: new Date(),
        updatedBy: req.user._id,
      }],
    });

    // Populate for response + sheets write
    const populatedTask = await Task.findById(newTask._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    // Audit Logging to Google Sheet via Webhook (Non-blocking)
    googleSheetService.appendRow({
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      action: `Task Created: ${populatedTask.title}`,
      status: 'Success',
      date: new Date().toISOString()
    }).catch(err => console.error('Google Sheet Logging Error:', err.message));

    // OUTBOUND SYNC: Append this task as a new row in Google Sheets (async, non-blocking)
    const sheetsResult = await sheetsService.appendRow(populatedTask).catch(err => {
      console.error('[TaskController] Sheets appendRow error:', err.message);
      return { error: err.message };
    });

    // Increment user's tasksAssigned counter
    await User.findByIdAndUpdate(assignedTo, { $inc: { tasksAssigned: 1 } });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: populatedTask,
      sheetsSync: sheetsResult,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// PATCH /api/tasks/:id — Update task fields (admin/manager)
// ─────────────────────────────────────────────────────────────────────────
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('assignedTo', 'name email').populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// PATCH /api/tasks/:id/status — Update task status
// Triggers Google Sheets row update (status + completedAt)
// ─────────────────────────────────────────────────────────────────────────
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const task = await Task.findById(req.params.id).populate('assignedTo', 'name email department');

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    // ROLE CHECK: Employee can only update their own tasks
    if (req.user.role === 'employee' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, error: 'Unauthorized — this task is not assigned to you' });
    }

    // Prevent going backwards: completed tasks can only be viewed
    if (task.status === 'completed' && status !== 'completed') {
      return res.status(400).json({ success: false, error: 'Completed tasks cannot be re-opened' });
    }

    const now = new Date();

    // Set timestamps based on status transition
    if (status === 'in_progress' && !task.startedAt) {
      task.startedAt = now;
    }
    if (status === 'completed' && !task.completedAt) {
      task.completedAt = now;
    }

    task.status = status;
    if (notes) task.notes = notes;

    task.history.push({
      status,
      updatedAt: now,
      updatedBy: req.user._id,
    });

    await task.save();

    // OUTBOUND SYNC: Update the row in Google Sheets (async, non-blocking)
    const sheetsResult = await sheetsService.updateRowByTitle(task).catch(err => {
      console.error('[TaskController] Sheets updateRow error:', err.message);
      return { error: err.message };
    });

    // If task just completed, increment employee's tasksCompleted counter
    if (status === 'completed') {
      await User.findByIdAndUpdate(task.assignedTo._id, { $inc: { tasksCompleted: 1 } });
    }

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      message: `Task status updated to ${status}`,
      data: populatedTask,
      sheetsSync: sheetsResult,
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// DELETE /api/tasks/:id — Delete a task (admin only enforced in routes)
// ─────────────────────────────────────────────────────────────────────────
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
