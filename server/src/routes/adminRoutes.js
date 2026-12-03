import { Router } from 'express';
import { z } from 'zod';
import {
  createPlan,
  getDashboardStats,
  listAllPlans,
  listAuditLogs,
  listContacts,
  listMemberships,
  listPayments,
  listUsers,
  updateContactStatus,
  updateMembershipStatus,
  updatePlan,
  updateUserStatus,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = Router();

const userStatusSchema = z.object({
  isActive: z.boolean(),
});

const membershipStatusSchema = z.object({
  status: z.enum(['active', 'suspended', 'cancelled', 'expired']),
  reason: z.string().trim().max(300).optional(),
});

const createPlanSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  durationMonths: z.number().int().min(1).max(36),
  price: z.number().min(0),
  benefits: z.array(z.string().trim().min(1)).default([]),
  isPopular: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

const updatePlanSchema = createPlanSchema.partial();

const contactStatusSchema = z.object({
  status: z.enum(['new', 'read', 'resolved']),
});

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.patch('/users/:id/status', validateRequest(userStatusSchema), updateUserStatus);
router.get('/memberships', listMemberships);
router.patch('/memberships/:id/status', validateRequest(membershipStatusSchema), updateMembershipStatus);
router.get('/plans', listAllPlans);
router.post('/plans', validateRequest(createPlanSchema), createPlan);
router.patch('/plans/:id', validateRequest(updatePlanSchema), updatePlan);
router.get('/payments', listPayments);
router.get('/contacts', listContacts);
router.patch('/contacts/:id', validateRequest(contactStatusSchema), updateContactStatus);
router.get('/audit-logs', listAuditLogs);

export default router;
