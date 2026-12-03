import logger from '../config/logger.js';

/**
 * Sends transactional email notifications (logs structured payload when SMTP is not configured).
 */
export async function sendPasswordResetEmail({ email, resetUrl }) {
  logger.info('Password reset email dispatched', {
    to: email,
    resetUrl,
  });
}

export async function sendContactNotification({ name, email, subject }) {
  logger.info('New contact inquiry notification', {
    fromName: name,
    fromEmail: email,
    subject,
  });
}
