import logger from '../config/logger.js';
import { syncExpiredAndScheduledMemberships } from '../services/membershipService.js';

let intervalId = null;

/**
 * Starts periodic membership expiry & scheduled-activation processor.
 */
export function startExpiryJob(intervalMs = 15 * 60 * 1000) {
  if (intervalId) return intervalId;

  intervalId = setInterval(async () => {
    try {
      await syncExpiredAndScheduledMemberships();
    } catch (err) {
      logger.error('Membership expiry job failed', { error: err.message });
    }
  }, intervalMs);

  // Prevent timer from keeping Node event loop alive during graceful shutdown
  if (typeof intervalId.unref === 'function') {
    intervalId.unref();
  }

  logger.info('Membership expiry processor started', { intervalMs });
  return intervalId;
}

export function stopExpiryJob() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
