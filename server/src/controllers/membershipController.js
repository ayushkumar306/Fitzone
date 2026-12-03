import Membership from '../models/Membership.js';
import { calculateMembershipProgress } from '../services/membershipDateService.js';
import {
  prepareRenewalMembership,
  syncExpiredAndScheduledMemberships,
} from '../services/membershipService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMyMemberships = asyncHandler(async (req, res) => {
  const now = new Date();
  await syncExpiredAndScheduledMemberships(req.user._id, now);

  const activeMembership = await Membership.findOne({
    userId: req.user._id,
    status: 'active',
  })
    .populate('planId')
    .sort({ endDate: -1 });

  const scheduledMemberships = await Membership.find({
    userId: req.user._id,
    status: 'scheduled',
  })
    .populate('planId')
    .sort({ startDate: 1 });

  const progress = activeMembership
    ? calculateMembershipProgress(activeMembership.startDate, activeMembership.endDate, now)
    : null;

  res.status(200).json({
    success: true,
    activeMembership,
    scheduledMemberships,
    progress,
  });
});

export const getMembershipHistory = asyncHandler(async (req, res) => {
  await syncExpiredAndScheduledMemberships(req.user._id);

  const memberships = await Membership.find({ userId: req.user._id })
    .populate('planId')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    memberships,
  });
});

export const renewMembership = asyncHandler(async (req, res) => {
  const { planId } = req.body;
  const result = await prepareRenewalMembership({
    userId: req.user._id,
    planId,
  });

  res.status(201).json({
    success: true,
    message: 'Renewal request created. Complete payment verification to activate or schedule.',
    membership: result.membership,
    plan: result.plan,
    projectedStatus: result.projectedStatus,
  });
});
