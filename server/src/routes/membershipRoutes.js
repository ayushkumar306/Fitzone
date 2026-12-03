import { Router } from 'express';
import { z } from 'zod';
import {
  getMembershipHistory,
  getMyMemberships,
  renewMembership,
} from '../controllers/membershipController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = Router();

const renewSchema = z.object({
  planId: z.string().trim().min(1, 'Plan ID is required'),
});

router.use(protect);
router.get('/my', getMyMemberships);
router.get('/history', getMembershipHistory);
router.post('/renew', validateRequest(renewSchema), renewMembership);

export default router;
