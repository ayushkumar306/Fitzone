import logger from '../config/logger.js';
import AuditLog from '../models/AuditLog.js';

/**
 * Records critical admin actions for accountability and auditing.
 */
export async function recordAuditLog({ actorId, action, targetType, targetId, metadata = {} }) {
  const entry = await AuditLog.create({
    actorId,
    action,
    targetType,
    targetId,
    metadata,
  });

  logger.info('Admin audit log recorded', {
    actorId: actorId.toString(),
    action,
    targetType,
    targetId: targetId.toString(),
  });

  return entry;
}
