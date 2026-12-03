import crypto from 'crypto';
import mongoose from 'mongoose';
import env from '../config/env.js';
import logger from '../config/logger.js';
import { getRazorpayClient } from '../config/razorpay.js';
import Membership from '../models/Membership.js';
import MembershipPlan from '../models/MembershipPlan.js';
import Payment from '../models/Payment.js';
import ApiError from '../utils/ApiError.js';
import { activateOrScheduleMembership, syncExpiredAndScheduledMemberships } from './membershipService.js';

function timingSafeHexEqual(expectedHex, providedHex) {
  if (!expectedHex || !providedHex || typeof providedHex !== 'string') {
    return false;
  }
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(providedHex, 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function verifyCheckoutSignature({ orderId, paymentId, signature, secret = env.razorpay.keySecret }) {
  if (!secret) {
    throw new ApiError(503, 'Razorpay secret is not configured on the server.');
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}

export function verifyWebhookSignature({ rawBody, signature, secret = env.razorpay.webhookSecret }) {
  if (!secret) {
    throw new ApiError(503, 'Razorpay webhook secret is not configured on the server.');
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}

/**
 * Creates a Razorpay order using server-side plan pricing from MongoDB and stores a pending Payment.
 */
export async function createRazorpayOrderForUser({ userId, planId }) {
  const query = mongoose.isValidObjectId(planId)
    ? { _id: planId, isActive: true }
    : { slug: String(planId).toLowerCase(), isActive: true };

  const plan = await MembershipPlan.findOne(query);
  if (!plan) {
    throw new ApiError(404, 'Selected membership plan is not available.');
  }

  const now = new Date();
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

  const amountPaise = Math.round(plan.price * 100);
  const razorpay = getRazorpayClient();

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: plan.currency || 'INR',
    receipt: `fz_${String(userId).slice(-6)}_${Date.now()}`,
    notes: {
      userId: String(userId),
      planId: String(plan._id),
      planSlug: plan.slug,
    },
  });

  const payment = await Payment.create({
    userId,
    planId: plan._id,
    amount: plan.price,
    currency: plan.currency || 'INR',
    provider: 'razorpay',
    razorpayOrderId: order.id,
    status: 'pending',
    verificationStatus: 'unverified',
  });

  logger.info('Razorpay order created', {
    userId: String(userId),
    planSlug: plan.slug,
    orderId: order.id,
    amountInr: plan.price,
  });

  return {
    orderId: order.id,
    amount: order.amount,
    amountInr: plan.price,
    currency: order.currency,
    keyId: env.razorpay.keyId,
    paymentId: payment._id,
    plan,
  };
}

/**
 * Atomically settles a verified payment and activates/schedules membership once.
 */
export async function settleVerifiedPayment({
  payment,
  razorpayPaymentId,
  razorpaySignature = null,
}) {
  if (payment.status === 'paid' && payment.membershipId) {
    const existingMembership = await Membership.findById(payment.membershipId).populate('planId');
    return {
      alreadyProcessed: true,
      payment,
      membership: existingMembership,
    };
  }

  const claimedPayment = await Payment.findOneAndUpdate(
    { _id: payment._id, status: { $ne: 'paid' } },
    {
      $set: {
        status: 'paid',
        verificationStatus: 'verified',
        razorpayPaymentId,
        ...(razorpaySignature ? { razorpaySignature } : {}),
        verifiedAt: new Date(),
        failureReason: '',
      },
    },
    { new: true },
  );

  if (!claimedPayment) {
    const settled = await Payment.findById(payment._id);
    const existingMembership = settled?.membershipId
      ? await Membership.findById(settled.membershipId).populate('planId')
      : null;
    return {
      alreadyProcessed: true,
      payment: settled,
      membership: existingMembership,
    };
  }

  const membership = await activateOrScheduleMembership({
    userId: claimedPayment.userId,
    planId: claimedPayment.planId,
    paymentId: claimedPayment._id,
  });

  claimedPayment.membershipId = membership._id;
  await claimedPayment.save();

  const populatedMembership = await Membership.findById(membership._id).populate('planId');

  logger.info('Payment verified and membership settled', {
    paymentId: String(claimedPayment._id),
    membershipId: String(membership._id),
    status: membership.status,
  });

  return {
    alreadyProcessed: false,
    payment: claimedPayment,
    membership: populatedMembership,
  };
}

/**
 * Verifies Razorpay Checkout signature and user ownership before activating membership.
 */
export async function verifyAndSettleCheckoutPayment({
  userId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) {
    throw new ApiError(404, 'Payment order not found.');
  }

  if (String(payment.userId) !== String(userId)) {
    throw new ApiError(403, 'You are not authorized to verify this payment order.');
  }

  if (payment.status === 'paid' && payment.membershipId) {
    const membership = await Membership.findById(payment.membershipId).populate('planId');
    return { alreadyProcessed: true, payment, membership };
  }

  const isValidSignature = verifyCheckoutSignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!isValidSignature) {
    await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $ne: 'paid' } },
      {
        $set: {
          status: 'failed',
          verificationStatus: 'failed',
          failureReason: 'INVALID_PAYMENT_SIGNATURE',
        },
      },
    );
    throw new ApiError(400, 'Payment signature verification failed.');
  }

  return settleVerifiedPayment({
    payment,
    razorpayPaymentId,
    razorpaySignature,
  });
}

/**
 * Records a client-reported payment failure without ever activating a membership.
 */
export async function markPaymentFailedByUser({
  userId,
  razorpayOrderId,
  razorpayPaymentId = null,
  reason = 'PAYMENT_FAILED',
}) {
  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) {
    throw new ApiError(404, 'Payment order not found.');
  }
  if (String(payment.userId) !== String(userId)) {
    throw new ApiError(403, 'You are not authorized to update this payment order.');
  }

  // Never downgrade an already verified paid payment
  if (payment.status === 'paid') {
    return payment;
  }

  payment.status = 'failed';
  payment.verificationStatus = 'failed';
  payment.failureReason = reason;
  if (razorpayPaymentId) {
    payment.razorpayPaymentId = razorpayPaymentId;
  }
  await payment.save();
  return payment;
}

/**
 * Processes verified Razorpay webhook events idempotently and safely handles out-of-order events.
 */
export async function handleRazorpayWebhook({ rawBody, signature }) {
  const isValid = verifyWebhookSignature({ rawBody, signature });
  if (!isValid) {
    throw new ApiError(400, 'Invalid Razorpay webhook signature.');
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new ApiError(400, 'Invalid webhook JSON payload.');
  }

  const event = payload.event;
  const paymentEntity = payload.payload?.payment?.entity || null;
  const orderEntity = payload.payload?.order?.entity || null;

  const orderId = paymentEntity?.order_id || orderEntity?.id;
  const razorpayPaymentId = paymentEntity?.id || null;

  if (!orderId) {
    return { ignored: true, reason: 'NO_ORDER_ID' };
  }

  const payment = await Payment.findOne({ razorpayOrderId: orderId });
  if (!payment) {
    logger.warn('Webhook received for unknown order', { event, orderId });
    return { ignored: true, reason: 'ORDER_NOT_FOUND' };
  }

  if (event === 'payment.captured' || event === 'order.paid') {
    if (paymentEntity) {
      const expectedPaise = Math.round(payment.amount * 100);
      if (paymentEntity.amount !== expectedPaise || paymentEntity.currency !== payment.currency) {
        logger.warn('Webhook amount/currency mismatch', {
          orderId,
          expectedPaise,
          receivedAmount: paymentEntity.amount,
        });
        return { ignored: true, reason: 'AMOUNT_MISMATCH' };
      }
    }

    const result = await settleVerifiedPayment({
      payment,
      razorpayPaymentId: razorpayPaymentId || `wh_${orderId}`,
    });

    return {
      processed: true,
      event,
      alreadyProcessed: result.alreadyProcessed,
    };
  }

  if (event === 'payment.failed') {
    // Out-of-order protection: never overwrite an already paid/verified payment
    if (payment.status === 'paid') {
      return { ignored: true, reason: 'ALREADY_PAID' };
    }

    await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $ne: 'paid' } },
      {
        $set: {
          status: 'failed',
          verificationStatus: 'failed',
          ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
          failureReason:
            paymentEntity?.error_description ||
            paymentEntity?.error_code ||
            'WEBHOOK_PAYMENT_FAILED',
        },
      },
    );

    return { processed: true, event };
  }

  return { ignored: true, event };
}
