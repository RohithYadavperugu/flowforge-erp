/**
 * Mock Notification Service
 * Role: Handle In-app, Email, and SMS notifications (Simulated for demo)
 */

class NotificationService {
  async send(options) {
    const { userId, type, message, email, phone } = options;

    // 1. Log to console for demo visibility
    console.log(`🔔 NOTIFICATION [${type.toUpperCase()}] to User ${userId || email || phone}: ${message}`);

    // In a real app, you'd trigger SendGrid/Twilio/AWS SNS here
    if (email) await this.sendEmail(email, message);
    if (phone) await this.sendSMS(phone, message);

    return { success: true };
  }

  async sendEmail(to, msg) {
    // Mock SMTP call
    return true;
  }

  async sendSMS(to, msg) {
    // Mock SMS API call
    return true;
  }
}

module.exports = new NotificationService();
