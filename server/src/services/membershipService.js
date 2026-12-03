import Membership from '../models/Membership.js';
import MembershipPlan from '../models/MembershipPlan.js';
import ApiError from '../utils/ApiError.js';
import { addCalendarMonths } from './membershipDateService.js';

/**
 * Transitions past-due active memberships to 'expired' and promotes due 'scheduled' memberships to 'active'.
 */
export async function syncExpiredAndScheduledMemberships(userId = null, now = new Date()) {
  const userFilter = userId ? { userId } : {};

  await Membership.updateMany(
    { ...userFilter, status: 'active', endDate: { $lte: now } },
    { $set: { status: 'expired' } },
  );

  await Membership.updateMany(
    { ...userFilter, status: 'scheduled', startDate: { $lte: now }, endDate: { $gt: now } },
    { $set: { status: 'active' } },
  );

  await Membership.updateMany(
    { ...userFilter, status: 'scheduled', endDate: { $lte: now } },
    { $set: { status: 'expired' } },
  );
}

/**
 * Computes the next non-overlapping validity window for a user's purchase or renewal.
 */
export async function computeMembershipWindow(userId, durationMonths, now = new Date()) {
  await syncExpiredAndScheduledMemberships(userId, now);

  const latestActiveOrScheduled = await Membership.findOne({
    userId,
    status: { $in: ['active', 'scheduled'] },
    endDate: { $gt: now },
  }).sort({ endDate: -1 });

  if (latestActiveOrScheduled) {
    const startDate = new Date(latestActiveOrScheduled.endDate);
    const endDate = addCalendarMonths(startDate, durationMonths);
    return {
      startDate,
      endDate,
      status: 'scheduled',
      hasExistingActive: true,
    };
  }

  const startDate = new Date(now);
  const endDate = addCalendarMonths(startDate, durationMonths);
  return {
    startDate,
    endDate,
    status: 'active',
    hasExistingActive: false,
  };
}

/**
 * Activates or schedules a membership ONLY after verified payment or authorized admin action.
 */
export async function activateOrScheduleMembership({
  userId,
  planId,
  paymentId = null,
  now = new Date(),
  allowOverlap = false,
}) {
  const plan = await MembershipPlan.findById(planId);
  if (!plan || !plan.isActive) {
    throw new ApiError(404, 'Selected membership plan is not available.');
  }

  if (allowOverlap) {
    const startDate = new Date(now);
    const endDate = addCalendarMonths(startDate, plan.durationMonths);
    return Membership.create({
      userId,
      planId: plan._id,
      paymentId,
      startDate,
      endDate,
      status: 'active',
    });
  }

  const window = await computeMembershipWindow(userId, plan.durationMonths, now);

  return Membership.create({
    userId,
    planId: plan._id,
    paymentId,
    startDate: window.startDate,
    endDate: window.endDate,
    status: window.status,
  });
}

/**
 * Creates a pending renewal record awaiting payment verification (prevents duplicate active overlap).
 */
export async function prepareRenewalMembership({ userId, planId, now = new Date() }) {
  const plan = await MembershipPlan.findById(planId);
  if (!plan || !plan.isActive) {
    throw new ApiError(404, 'Selected membership plan is not available.');
  }

  await syncExpiredAndScheduledMemberships(userId, now);

  const existingScheduled = await Membership.findOne({
    userId,
    status: 'scheduled',
    endDate: { $gt: now },
  });

  if (existingScheduled) {
    throw new ApiError(
      409,
      'You already have a scheduled renewal queued. Overlapping renewals are prevented.',
    );
  }

  const window = await computeMembershipWindow(userId, plan.durationMonths, now);

  const pendingMembership = await Membership.create({
    userId,
    planId: plan._id,
    startDate: window.startDate,
    endDate: window.endDate,
    status: 'pending',
    statusReason: 'Awaiting payment verification',
  });

  return {
    membership: pendingMembership,
    plan,
    projectedStatus: window.status,
  };
}
