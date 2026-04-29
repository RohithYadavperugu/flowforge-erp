const Task = require('../models/taskModel');
const sheetsService = require('./sheetsService');

/**
 * DeadlineService — Automated task failure & Google Sheets sync
 *
 * Runs every 5 minutes (configurable via DEADLINE_CHECK_INTERVAL_MS env var).
 * Finds all tasks past their deadline that are not completed/failed,
 * marks them as failed, pushes to task history, and syncs back to Google Sheets.
 */

let _intervalId = null;
let _lastRun = null;
let _failedInLastRun = 0;

const CHECK_INTERVAL_MS = parseInt(process.env.DEADLINE_CHECK_INTERVAL_MS) || 5 * 60 * 1000; // 5 min

/**
 * Core check: query DB for overdue tasks and mark them failed
 */
async function checkAndMarkOverdueTasks() {
  try {
    const now = new Date();

    // Find tasks that are past deadline and still active (not completed or already failed)
    const overdueTasks = await Task.find({
      deadline: { $lt: now },
      status: { $in: ['pending', 'in_progress'] },
    }).populate('assignedTo', 'name email department');

    if (overdueTasks.length === 0) {
      _lastRun = now;
      _failedInLastRun = 0;
      return 0;
    }

    console.log(`⏰ [DeadlineService] Found ${overdueTasks.length} overdue task(s) — marking failed`);

    let failedCount = 0;
    for (const task of overdueTasks) {
      try {
        // Update status to failed
        task.status = 'failed';
        task.history.push({
          status: 'failed',
          updatedAt: now,
          updatedBy: null, // system action
        });
        await task.save();
        failedCount++;

        // Write status update back to Google Sheets (fire & forget — non-blocking)
        sheetsService.updateRowByTitle(task).catch(err => {
          console.error(`[DeadlineService] Sheets write-back failed for "${task.title}":`, err.message);
        });

        console.log(`  ❌ Task failed: "${task.title}" (dept: ${task.department})`);
      } catch (taskErr) {
        console.error(`[DeadlineService] Error processing task "${task.title}":`, taskErr.message);
      }
    }

    _lastRun = now;
    _failedInLastRun = failedCount;
    console.log(`✅ [DeadlineService] Run complete — ${failedCount} tasks marked failed`);
    return failedCount;
  } catch (err) {
    console.error('❌ [DeadlineService] Check failed:', err.message);
    return 0;
  }
}

/**
 * Start the deadline checker cron interval
 * Called once from server.js after DB connects
 */
function startDeadlineChecker() {
  if (_intervalId) {
    console.warn('[DeadlineService] Already running — skipping duplicate start');
    return;
  }

  console.log(`⏰ [DeadlineService] Starting — interval: ${CHECK_INTERVAL_MS / 1000}s`);

  // Run immediately on startup (catches any tasks already overdue)
  checkAndMarkOverdueTasks();

  // Then run on interval
  _intervalId = setInterval(checkAndMarkOverdueTasks, CHECK_INTERVAL_MS);
}

/**
 * Stop the cron (useful for tests or graceful shutdown)
 */
function stopDeadlineChecker() {
  if (_intervalId) {
    clearInterval(_intervalId);
    _intervalId = null;
    console.log('[DeadlineService] Stopped');
  }
}

/**
 * Get metadata about the last run (used by health/status endpoints)
 */
function getStatus() {
  return {
    running: !!_intervalId,
    checkIntervalMs: CHECK_INTERVAL_MS,
    lastRun: _lastRun,
    failedInLastRun: _failedInLastRun,
  };
}

module.exports = {
  startDeadlineChecker,
  stopDeadlineChecker,
  checkAndMarkOverdueTasks,
  getStatus,
};
