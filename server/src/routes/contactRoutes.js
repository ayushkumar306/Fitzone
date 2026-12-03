import { Router } from 'express';
import { z } from 'zod';
import { submitContactForm } from '../controllers/contactController.js';
import { contactLimiter } from '../middleware/rateLimitMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Please provide a valid email address'),
  phone: z.string().trim().min(7, 'Please provide a valid phone number').max(20),
  subject: z.string().trim().min(2, 'Subject is required').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

router.post('/', contactLimiter, validateRequest(contactSchema), submitContactForm);

export default router;
