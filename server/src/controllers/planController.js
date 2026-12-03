import mongoose from 'mongoose';
import MembershipPlan from '../models/MembershipPlan.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listActivePlans = asyncHandler(async (_req, res) => {
  const plans = await MembershipPlan.find({ isActive: true }).sort({ durationMonths: 1 });
  res.status(200).json({
    success: true,
    plans,
  });
});

export const getPlanByIdOrSlug = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id)
    ? { _id: id, isActive: true }
    : { slug: id.toLowerCase(), isActive: true };

  const plan = await MembershipPlan.findOne(query);
  if (!plan) {
    throw new ApiError(404, 'Membership plan not found.');
  }

  res.status(200).json({
    success: true,
    plan,
  });
});
