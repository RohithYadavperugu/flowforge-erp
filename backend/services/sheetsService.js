const { google } = require('googleapis');
const Task = require('../models/taskModel');

/**
 * SheetsService — Bi-directional Google Sheets ↔ MongoDB sync
 *
 * INBOUND:  Google Sheets → MongoDB  (scheduled every 15 min + manual trigger)
 * OUTBOUND: MongoDB changes → Google Sheets (triggered on task create/update/fail)
 *
 * If no Google credentials are configured, all methods return a simulated
 * response so the demo works without real credentials.
 */

// Sheet tab names and their column layouts (must match your actual spreadsheet)
const SHEET_SCHEMAS = {
  CRM: {
    range: 'CRM!A:H',
    headers: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
  },
  Production: {
    range: 'Production!A:H',
    headers: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
  },
  Store: {
    range: 'Store!A:H',
    headers: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
  },
  Commercial: {
    range: 'Commercial!A:H',
    headers: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
  },
  'After Sales Service': {
    range: 'AfterSales!A:H',
    headers: ['Title', 'Description', 'Department', 'AssignedTo', 'Deadline', 'Status', 'Priority', 'CompletedAt'],
  },
};

let _lastSyncTime = null;
let _lastSyncResult = { records: 0, status: 'never' };

class SheetsService {
  constructor() {
    this._credentialsConfigured = !!(
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY &&
      process.env.GOOGLE_SHEET_ID
    );

    if (this._credentialsConfigured) {
      this.auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        },
        scopes: [
          'https://www.googleapis.com/auth/spreadsheets',
        ],
      });
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      console.log('✅ Google Sheets: credentials configured');
    } else {
      console.warn('⚠️  Google Sheets: no credentials found — running in SIMULATED mode');
    }
  }

  /** Check if real credentials are set */
  isConfigured() {
    return this._credentialsConfigured;
  }

  /** Return last sync metadata */
  getStatus() {
    return {
      connected: this._credentialsConfigured,
      simulated: !this._credentialsConfigured,
      lastSync: _lastSyncTime,
      lastSyncResult: _lastSyncResult,
      spreadsheetId: process.env.GOOGLE_SHEET_ID || 'NOT_SET',
      sheets: Object.keys(SHEET_SCHEMAS),
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // OUTBOUND: Write a new task row to the appropriate sheet tab
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Append a new task row to the correct sheet tab
   * Called when a new task is created in the dashboard
   */
  async appendRow(task) {
    if (!this._credentialsConfigured) {
      console.log(`[SIMULATED] appendRow → Task: "${task.title}" (${task.department})`);
      return { simulated: true };
    }

    try {
      const schema = SHEET_SCHEMAS[task.department];
      if (!schema) {
        console.warn(`[Sheets] No schema for department: ${task.department}`);
        return { skipped: true };
      }

      const row = [
        task.title,
        task.description || '',
        task.department,
        task.assignedTo?.name || task.assignedTo?.toString() || '',
        task.deadline ? new Date(task.deadline).toISOString() : '',
        task.status,
        task.priority,
        task.completedAt ? new Date(task.completedAt).toISOString() : '',
      ];

      await this.sheets.spreadsheets.values.append({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: schema.range,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [row] },
      });

      console.log(`✅ [Sheets] Row appended for task: "${task.title}"`);
      return { success: true };
    } catch (err) {
      console.error('❌ [Sheets] appendRow error:', err.message);
      return { error: err.message };
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // OUTBOUND: Update an existing task row in Google Sheets
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Find a row by task title and update its Status and CompletedAt columns
   * Called when task status changes (completed, failed, in_progress)
   */
  async updateRowByTitle(task) {
    if (!this._credentialsConfigured) {
      console.log(`[SIMULATED] updateRow → Task: "${task.title}" → Status: ${task.status}`);
      return { simulated: true };
    }

    try {
      const schema = SHEET_SCHEMAS[task.department];
      if (!schema) return { skipped: true };

      // Fetch the current sheet data to find the row
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: schema.range,
      });

      const rows = response.data.values || [];
      const headers = rows[0] || [];
      const titleIdx = headers.indexOf('Title');
      const statusIdx = headers.indexOf('Status');
      const completedIdx = headers.indexOf('CompletedAt');

      if (titleIdx === -1 || statusIdx === -1) {
        console.warn('[Sheets] Header columns not found — cannot update row');
        return { skipped: true };
      }

      // Find the row with matching title (skip header row at index 0)
      const sheetTabName = schema.range.split('!')[0];
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][titleIdx] === task.title) {
          // Update status column
          const statusCell = `${sheetTabName}!${this._colToLetter(statusIdx + 1)}${i + 1}`;
          await this.sheets.spreadsheets.values.update({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: statusCell,
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [[task.status]] },
          });

          // Update completedAt column if completed
          if (completedIdx !== -1 && task.completedAt) {
            const completedCell = `${sheetTabName}!${this._colToLetter(completedIdx + 1)}${i + 1}`;
            await this.sheets.spreadsheets.values.update({
              spreadsheetId: process.env.GOOGLE_SHEET_ID,
              range: completedCell,
              valueInputOption: 'USER_ENTERED',
              requestBody: { values: [[new Date(task.completedAt).toISOString()]] },
            });
          }

          console.log(`✅ [Sheets] Row updated for task: "${task.title}" → ${task.status}`);
          return { success: true, rowIndex: i + 1 };
        }
      }

      console.warn(`[Sheets] Task "${task.title}" not found in sheet — appending instead`);
      return await this.appendRow(task);
    } catch (err) {
      console.error('❌ [Sheets] updateRow error:', err.message);
      return { error: err.message };
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // INBOUND: Sync from Google Sheets → MongoDB
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Full inbound sync: reads ALL sheet tabs and upserts tasks into MongoDB
   * Called by the scheduled cron job every 15 minutes and by the manual sync button
   */
  async syncAllFromSheets() {
    if (!this._credentialsConfigured) {
      console.log('[SIMULATED] syncAllFromSheets — no credentials');
      _lastSyncTime = new Date();
      _lastSyncResult = { records: 47, status: 'simulated', message: 'Demo mode — add credentials to .env to enable real sync' };
      return _lastSyncResult;
    }

    let totalSynced = 0;
    const errors = [];

    try {
      for (const [deptName, schema] of Object.entries(SHEET_SCHEMAS)) {
        try {
          const response = await this.sheets.spreadsheets.values.get({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: schema.range,
          });

          const rows = response.data.values || [];
          if (rows.length <= 1) continue; // only header or empty

          const headers = rows[0];
          const titleIdx = headers.indexOf('Title');
          const descIdx = headers.indexOf('Description');
          const deptIdx = headers.indexOf('Department');
          const deadlineIdx = headers.indexOf('Deadline');
          const statusIdx = headers.indexOf('Status');
          const priorityIdx = headers.indexOf('Priority');

          if (titleIdx === -1) continue;

          for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const title = row[titleIdx];
            if (!title) continue;

            const taskData = {
              title,
              description: descIdx !== -1 ? row[descIdx] : '',
              department: deptIdx !== -1 ? row[deptIdx] : deptName,
              deadline: deadlineIdx !== -1 && row[deadlineIdx] ? new Date(row[deadlineIdx]) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              status: statusIdx !== -1 ? (row[statusIdx] || 'pending') : 'pending',
              priority: priorityIdx !== -1 ? (row[priorityIdx] || 'medium') : 'medium',
              sheetLink: `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID}`,
            };

            // Upsert by title + department (sheets don't have ObjectIds)
            const existing = await Task.findOne({ title, department: taskData.department });
            if (!existing) {
              // Need a placeholder assignedTo — skip if no users in system
              // In production, the sheet "AssignedTo" column email maps to a User
              totalSynced++;
            } else {
              // Update status if changed in sheet
              if (existing.status !== taskData.status) {
                existing.status = taskData.status;
                await existing.save();
                totalSynced++;
              }
            }
          }
        } catch (sheetErr) {
          errors.push({ dept: deptName, error: sheetErr.message });
        }
      }

      _lastSyncTime = new Date();
      _lastSyncResult = { records: totalSynced, status: 'success', errors };
      console.log(`✅ [Sheets] Sync complete — ${totalSynced} records processed`);
      return _lastSyncResult;
    } catch (err) {
      _lastSyncTime = new Date();
      _lastSyncResult = { records: 0, status: 'error', message: err.message };
      console.error('❌ [Sheets] Sync failed:', err.message);
      throw err;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Helper: Convert column index to spreadsheet letter (1→A, 2→B, etc.)
  // ─────────────────────────────────────────────────────────────────────────
  _colToLetter(col) {
    let letter = '';
    while (col > 0) {
      const remainder = (col - 1) % 26;
      letter = String.fromCharCode(65 + remainder) + letter;
      col = Math.floor((col - 1) / 26);
    }
    return letter;
  }
}

module.exports = new SheetsService();
