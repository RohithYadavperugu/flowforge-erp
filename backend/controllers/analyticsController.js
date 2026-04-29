const Task = require('../models/taskModel');
const User = require('../models/userModel');

// ─────────────────────────────────────────────────────────────────────────
// GET /api/analytics/global — System-wide stats (Admin + Manager)
// ─────────────────────────────────────────────────────────────────────────
exports.getGlobalStats = async (req, res) => {
  try {
    const isManager = req.user.role === 'manager';
    const deptFilter = isManager ? { department: req.user.department } : {};

    // ── Task Summary ─────────────────────────────────────────────────────
    const [total, completed, pending, inProgress, failed] = await Promise.all([
      Task.countDocuments(deptFilter),
      Task.countDocuments({ ...deptFilter, status: 'completed' }),
      Task.countDocuments({ ...deptFilter, status: 'pending' }),
      Task.countDocuments({ ...deptFilter, status: 'in_progress' }),
      Task.countDocuments({ ...deptFilter, status: 'failed' }),
    ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // ── Department-wise breakdown ─────────────────────────────────────────
    const departmentStats = await Task.aggregate([
      ...(isManager ? [{ $match: { department: req.user.department } }] : []),
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        },
      },
      {
        $addFields: {
          completionRate: {
            $cond: [{ $gt: ['$total', 0] }, { $multiply: [{ $divide: ['$completed', '$total'] }, 100] }, 0],
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // ── 30-day daily trend (tasks created per day) ────────────────────────
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyTrend = await Task.aggregate([
      {
        $match: {
          ...deptFilter,
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          created: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // ── Top Performers (employees with highest completion rate) ───────────
    const topPerformers = await Task.aggregate([
      { $match: { status: 'completed', ...deptFilter } },
      { $group: { _id: '$assignedTo', completedCount: { $sum: 1 } } },
      { $sort: { completedCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          name: '$user.name',
          email: '$user.email',
          avatar: '$user.avatar',
          department: '$user.department',
          completedCount: 1,
        },
      },
    ]);

    // ── Recent Activity ───────────────────────────────────────────────────
    const recentTasks = await Task.find(deptFilter)
      .sort({ updatedAt: -1 })
      .limit(8)
      .populate('assignedTo', 'name avatar')
      .populate('createdBy', 'name');

    // ── Failure rate per department ───────────────────────────────────────
    const failureRates = departmentStats.map(d => ({
      department: d._id,
      failureRate: d.total > 0 ? Math.round((d.failed / d.total) * 100) : 0,
    }));

    res.json({
      success: true,
      data: {
        summary: { total, completed, pending, inProgress, failed, completionRate },
        departmentStats,
        dailyTrend,
        topPerformers,
        recentTasks,
        failureRates,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// GET /api/analytics/employee/:userId — Individual employee stats
// ─────────────────────────────────────────────────────────────────────────
exports.getEmployeeStats = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;

    const tasks = await Task.find({ assignedTo: userId }).sort({ createdAt: -1 });
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const failed = tasks.filter(t => t.status === 'failed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;

    // Average completion time (in hours)
    const completedWithTime = tasks.filter(t => t.status === 'completed' && t.startedAt && t.completedAt);
    const avgCompletionHours = completedWithTime.length > 0
      ? completedWithTime.reduce((sum, t) => sum + (new Date(t.completedAt) - new Date(t.startedAt)) / 3600000, 0) / completedWithTime.length
      : 0;

    res.json({
      success: true,
      data: {
        total,
        completed,
        failed,
        pending,
        inProgress,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        failureRate: total > 0 ? Math.round((failed / total) * 100) : 0,
        avgCompletionHours: Math.round(avgCompletionHours * 10) / 10,
        recentTasks: tasks.slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────
// GET /api/analytics/me — Current user's own stats
// ─────────────────────────────────────────────────────────────────────────
exports.getMyStats = async (req, res) => {
  req.params.userId = req.user._id;
  return exports.getEmployeeStats(req, res);
};
