import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MembershipPlan',
      required: true,
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'scheduled', 'active', 'expired', 'cancelled', 'suspended'],
      default: 'pending',
      index: true,
    },
    statusReason: {
      type: String,
      trim: true,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'memberships',
  },
);

membershipSchema.index({ userId: 1, status: 1, endDate: -1 });
membershipSchema.index({ status: 1, endDate: 1 });
membershipSchema.index({ status: 1, startDate: 1 });

const Membership = mongoose.model('Membership', membershipSchema);
export default Membership;
