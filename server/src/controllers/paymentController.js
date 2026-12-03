import { isRazorpayConfigured } from '../config/razorpay.js';
import Payment from '../models/Payment.js';
import {
  createRazorpayOrderForUser,
  handleRazorpayWebhook,
  markPaymentFailedByUser,
  verifyAndSettleCheckoutPayment,
} from '../services/paymentService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getPaymentConfigStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    configured: isRazorpayConfigured(),
    mode: 'test',
  });
});

export const createOrder = asyncHandler(async (req, res) => {
  const { planId } = req.body;
  const orderData = await createRazorpayOrderForUser({
    userId: req.user._id,
    planId,
  });

  res.status(201).json({
    success: true,
    order: {
      orderId: orderData.orderId,
      amount: orderData.amount,
      amountInr: orderData.amountInr,
      currency: orderData.currency,
      keyId: orderData.keyId,
    },
    plan: {
      id: orderData.plan._id,
      name: orderData.plan.name,
      slug: orderData.plan.slug,
      durationMonths: orderData.plan.durationMonths,
      price: orderData.plan.price,
    },
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const result = await verifyAndSettleCheckoutPayment({
    userId: req.user._id,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  res.status(200).json({
    success: true,
    message: result.alreadyProcessed
      ? 'Payment already verified.'
      : 'Payment verified and membership updated.',
    alreadyProcessed: result.alreadyProcessed,
    payment: result.payment,
    membership: result.membership,
  });
});

export const markPaymentFailed = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, reason } = req.body;

  const payment = await markPaymentFailedByUser({
    userId: req.user._id,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    reason,
  });

  res.status(200).json({
    success: true,
    payment,
  });
});

export const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ userId: req.user._id })
    .populate('planId', 'name slug durationMonths')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    payments,
  });
});

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const result = await handleRazorpayWebhook({
    rawBody: req.body,
    signature,
  });

  res.status(200).json({
    success: true,
    ...result,
  });
});
