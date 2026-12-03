import express, { Router } from 'express';
import { razorpayWebhook } from '../controllers/paymentController.js';

const router = Router();

// Raw body must be preserved before express.json() for HMAC SHA256 webhook verification
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  razorpayWebhook,
);

export default router;
