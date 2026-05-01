const axios = require('axios');

/**
 * GoogleSheetService - Handles logging to Google Sheets via an Apps Script Webhook.
 * This approach avoids using the complex Google Cloud API / Service Accounts.
 */
class GoogleSheetService {
  constructor() {
    this.webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;

    if (this.webhookUrl) {
      console.log('✅ Google Sheet Webhook Service Initialized');
    } else {
      console.warn('⚠️ Google Sheet Webhook URL missing in environment variables');
    }
  }

  /**
   * Appends a row to the Google Sheet by calling the Apps Script Webhook
   * @param {Object} data - { name, email, role, action, status, date }
   */
  async appendRow(data) {
    if (!this.webhookUrl) {
      console.warn('⚠️ Google Sheet Webhook URL not configured. Skipping log.');
      return null;
    }

    try {
      // Send data to Apps Script Webhook
      const response = await axios.post(this.webhookUrl, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data && response.data.status === 'success') {
        console.log('✅ Row appended to Google Sheet via Webhook');
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Google Sheet Webhook Error:', error.message);
      // We don't throw here to ensure it doesn't block the main API
      return null;
    }
  }
}

module.exports = new GoogleSheetService();
