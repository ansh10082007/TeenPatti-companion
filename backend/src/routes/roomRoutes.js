import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { create, join, read } from '../controllers/roomController.js';

const router = Router();

// Limit room creation and join attempts to 20 requests per minute per IP
const roomActionLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

// Room Routes (mounted at /api/rooms)
router.post('/', roomActionLimiter, create);
router.post('/join', roomActionLimiter, join);
router.get('/:code', read);

export default router;