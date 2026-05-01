const express = require('express');
const router = express.Router();
const sheetsService = require('../services/sheetsService');
const deadlineService = require('../services/deadlineService');
const googleSheetService = require('../services/googleSheetService');

// ─────────────────────────────────────────────────────────────────────────
// POST /api/sheets/sync — Manual trigger: Sync from Google Sheets → MongoDB
// ─────────────────────────────────────────────────────────────────────────
router.post('/sync', async (req, res) => {
  try {
    const result = await sheetsService.syncAllFromSheets();

    // Log the sync event to Google Sheets via Webhook (Non-blocking)
    googleSheetService.appendRow({
      name: req.user?.name || 'Admin',
      email: req.user?.email || 'admin@flowforge.com',
      role: req.user?.role || 'admin',
      action: 'Manual Sheet Sync',
      status: 'Success',
      date: new Date().toISOString()
    }).catch(err => console.error('Sync Logging Error:', err.message));

    res.json({
      success: true,
      message: result.status === 'simulated'
        ? 'Simulated sync complete (add Google credentials to enable real sync)'
        : `Sync complete — ${result.records} records processed`,
      data: {
        ...result,
        syncedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Sync failed: ' + error.message,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────
// GET /api/sheets/status — Connection status + last sync info
// ─────────────────────────────────────────────────────────────────────────
router.get('/status', (req, res) => {
  const sheetsStatus = sheetsService.getStatus();
  const deadlineStatus = deadlineService.getStatus();

  res.json({
    success: true,
    data: {
      sheets: sheetsStatus,
      deadlineChecker: deadlineStatus,
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────
// GET /api/sheets/config — Sheet schema configuration
// ─────────────────────────────────────────────────────────────────────────
router.get('/config', (req, res) => {
  res.json({
    success: true,
    data: {
      sheets: [
        {
          name: 'CRM',
          tabName: 'CRM',
          range: 'CRM!A:H',
          columns: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
          lastSync: sheetsService.getStatus().lastSync,
        },
        {
          name: 'Production',
          tabName: 'Production',
          range: 'Production!A:H',
          columns: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
          lastSync: sheetsService.getStatus().lastSync,
        },
        {
          name: 'Store',
          tabName: 'Store',
          range: 'Store!A:H',
          columns: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
          lastSync: sheetsService.getStatus().lastSync,
        },
        {
          name: 'Commercial',
          tabName: 'Commercial',
          range: 'Commercial!A:H',
          columns: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
          lastSync: sheetsService.getStatus().lastSync,
        },
        {
          name: 'After Sales Service',
          tabName: 'AfterSales',
          range: 'AfterSales!A:H',
          columns: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
          lastSync: sheetsService.getStatus().lastSync,
        },
      ],
      syncFrequency: '15 minutes (auto) + manual trigger',
      configured: sheetsService.isConfigured(),
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────
// POST /api/sheets/deadline-check — Manually trigger deadline checker
// ─────────────────────────────────────────────────────────────────────────
router.post('/deadline-check', async (req, res) => {
  try {
    const failed = await deadlineService.checkAndMarkOverdueTasks();
    res.json({
      success: true,
      message: `Deadline check complete — ${failed} task(s) marked failed`,
      data: deadlineService.getStatus(),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
