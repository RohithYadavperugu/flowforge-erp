const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// GET /api/analytics/global — Admin + Manager system-wide stats
router.get('/global', analyticsController.getGlobalStats);

// GET /api/analytics/me — Current user's personal stats
router.get('/me', analyticsController.getMyStats);

// GET /api/analytics/employee/:userId — Specific employee stats (Admin/Manager)
router.get('/employee/:userId', analyticsController.getEmployeeStats);

module.exports = router;
