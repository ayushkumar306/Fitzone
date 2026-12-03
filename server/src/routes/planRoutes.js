import { Router } from 'express';
import { getPlanByIdOrSlug, listActivePlans } from '../controllers/planController.js';

const router = Router();

router.get('/', listActivePlans);
router.get('/:id', getPlanByIdOrSlug);

export default router;
