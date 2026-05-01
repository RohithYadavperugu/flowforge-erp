const { google } = require('googleapis');

/**
 * GoogleSheets Service - Handles interaction with Google Sheets API
 * Uses Service Account authentication via a JSON credentials string.
 */
class GoogleSheetsService {
  constructor() {
    this.spreadsheetId = process.env.SHEET_ID;
    this.credentials = null;

    try {
      if (process.env.GOOGLE_CREDENTIALS) {
        this.credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
      }
    } catch (err) {
      console.error('❌ Failed to parse GOOGLE_CREDENTIALS:', err.message);
    }

    if (this.credentials && this.spreadsheetId) {
      this.auth = new google.auth.GoogleAuth({
        credentials: this.credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      console.log('✅ Google Sheets Service Initialized');
    } else {
      console.warn('⚠️ Google Sheets Service: Missing credentials or Sheet ID');
    }
  }

  /**
   * Appends a row to the Google Sheet
   * @param {Array} values - [name, email, role, action, status, date]
   */
  async appendRow(values) {
    if (!this.sheets || !this.spreadsheetId) {
      console.warn('⚠️ Google Sheets not configured. Skipping append.');
      return null;
    }

    try {
      // Append data to the first sheet (Sheet1) or specify a range
      const response = await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: 'Sheet1!A:F', // Assumes a sheet named Sheet1 with 6 columns
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [values],
        },
      });

      console.log('✅ Row appended to Google Sheet');
      return response.data;
    } catch (error) {
      console.error('❌ Google Sheets Append Error:', error.message);
      // We don't throw here to ensure it doesn't block the main API
      return null;
    }
  }
}

module.exports = new GoogleSheetsService();
