import { Router } from 'express';
import { z } from 'zod';
import {
  createOrder,
  getMyPayments,
  getPaymentConfigStatus,
  markPaymentFailed,
  verifyPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { paymentLimiter } from '../middleware/rateLimitMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = Router();

const createOrderSchema = z.object({
  planId: z.string().trim().min(1, 'Plan ID is required'),
});

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'Razorpay order ID is required'),
  razorpay_payment_id: z.string().trim().min(1, 'Razorpay payment ID is required'),
  razorpay_signature: z.string().trim().min(1, 'Razorpay signature is required'),
});

const markFailedSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'Razorpay order ID is required'),
  razorpay_payment_id: z.string().trim().optional(),
  reason: z.string().trim().max(300).optional(),
});

router.get('/status', getPaymentConfigStatus);
router.get('/my', protect, getMyPayments);
router.post('/create-order', protect, paymentLimiter, validateRequest(createOrderSchema), createOrder);
router.post('/verify', protect, paymentLimiter, validateRequest(verifyPaymentSchema), verifyPayment);
router.post('/mark-failed', protect, paymentLimiter, validateRequest(markFailedSchema), markPaymentFailed);

export default router;
