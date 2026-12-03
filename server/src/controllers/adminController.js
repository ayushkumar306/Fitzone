import Contact from '../models/Contact.js';
import Membership from '../models/Membership.js';
import MembershipPlan from '../models/MembershipPlan.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { recordAuditLog } from '../services/auditService.js';
import { syncExpiredAndScheduledMemberships } from '../services/membershipService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export const getDashboardStats = asyncHandler(async (_req, res) => {
  await syncExpiredAndScheduledMemberships();

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalMembers,
    activeMemberships,
    expiredMemberships,
    pendingPayments,
    newRegistrations,
    newContactsCount,
    revenueAgg,
    recentRegistrations,
    recentPayments,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Membership.countDocuments({ status: 'active' }),
    Membership.countDocuments({ status: 'expired' }),
    Payment.countDocuments({ status: { $in: ['created', 'pending'] } }),
    User.countDocuments({ role: 'user', createdAt: { $gte: thirtyDaysAgo } }),
    Contact.countDocuments({ status: 'new' }),
    Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    User.find({ role: 'user' }).sort({ createdAt: -1 }).limit(5),
    Payment.find()
      .populate('userId', 'name email')
      .populate('planId', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const revenueCollected = revenueAgg[0]?.total || 0;

  res.status(200).json({
    success: true,
    stats: {
      totalMembers,
      activeMemberships,
      expiredMemberships,
      revenueCollected,
      pendingPayments,
      newRegistrations,
      newContactsCount,
    },
    recentRegistrations,
    recentPayments,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (req.query.search) {
    const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }

  if (req.query.role === 'user' || req.query.role === 'admin') {
    filter.role = req.query.role;
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  if (id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot deactivate or change your own admin account status.');
  }

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const previousStatus = user.isActive;
  user.isActive = isActive;
  await user.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'USER_STATUS_UPDATED',
    targetType: 'user',
    targetId: user._id,
    metadata: { previousStatus, nextStatus: isActive },
  });

  res.status(200).json({
    success: true,
    message: `User account ${isActive ? 'activated' : 'deactivated'} successfully.`,
    user: user.toJSON(),
  });
});

export const listMemberships = asyncHandler(async (req, res) => {
  await syncExpiredAndScheduledMemberships();

  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }

  const [memberships, total] = await Promise.all([
    Membership.find(filter)
      .populate('userId', 'name email phone')
      .populate('planId', 'name slug durationMonths price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Membership.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    memberships,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const updateMembershipStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, reason = '' } = req.body;

  const membership = await Membership.findById(id);
  if (!membership) {
    throw new ApiError(404, 'Membership not found.');
  }

  const previousStatus = membership.status;
  membership.status = status;
  membership.statusReason = reason;
  membership.updatedBy = req.user._id;
  await membership.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'MEMBERSHIP_STATUS_UPDATED',
    targetType: 'membership',
    targetId: membership._id,
    metadata: { previousStatus, nextStatus: status, reason },
  });

  res.status(200).json({
    success: true,
    message: `Membership status updated to ${status}.`,
    membership,
  });
});

export const listAllPlans = asyncHandler(async (_req, res) => {
  const plans = await MembershipPlan.find().sort({ durationMonths: 1 });
  res.status(200).json({
    success: true,
    plans,
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const { name, slug, durationMonths, price, benefits, isPopular, isActive } = req.body;
  const resolvedSlug = (slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

  const existing = await MembershipPlan.findOne({ slug: resolvedSlug });
  if (existing) {
    throw new ApiError(409, 'A plan with this slug already exists.');
  }

  const plan = await MembershipPlan.create({
    name,
    slug: resolvedSlug,
    durationMonths,
    price,
    currency: 'INR',
    benefits,
    isPopular,
    isActive,
  });

  await recordAuditLog({
    actorId: req.user._id,
    action: 'PLAN_CREATED',
    targetType: 'plan',
    targetId: plan._id,
    metadata: { name: plan.name, price: plan.price, durationMonths: plan.durationMonths },
  });

  res.status(201).json({
    success: true,
    message: 'Membership plan created.',
    plan,
  });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const plan = await MembershipPlan.findById(id);
  if (!plan) {
    throw new ApiError(404, 'Membership plan not found.');
  }

  const allowedFields = ['name', 'durationMonths', 'price', 'benefits', 'isPopular', 'isActive'];
  for (const field of allowedFields) {
    if (field in req.body) {
      plan[field] = req.body[field];
    }
  }
  await plan.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'PLAN_UPDATED',
    targetType: 'plan',
    targetId: plan._id,
    metadata: req.body,
  });

  res.status(200).json({
    success: true,
    message: 'Membership plan updated.',
    plan,
  });
});

export const listPayments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('userId', 'name email')
      .populate('planId', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    payments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const listContacts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status && req.query.status !== 'all') {
    filter.status = req.query.status;
  }

  const [contacts, total] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Contact.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    contacts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const contact = await Contact.findById(id);
  if (!contact) {
    throw new ApiError(404, 'Contact submission not found.');
  }

  const previousStatus = contact.status;
  contact.status = status;
  await contact.save();

  await recordAuditLog({
    actorId: req.user._id,
    action: 'CONTACT_STATUS_UPDATED',
    targetType: 'contact',
    targetId: contact._id,
    metadata: { previousStatus, nextStatus: status },
  });

  res.status(200).json({
    success: true,
    message: `Contact message marked as ${status}.`,
    contact,
  });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [logs, total] = await Promise.all([
    AuditLog.find()
      .populate('actorId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    logs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});
