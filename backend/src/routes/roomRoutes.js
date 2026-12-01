import { Router } from 'express'; import rateLimit from 'express-rate-limit'; import { create, join, read } from '../controllers/roomController.js';
const router = Router(), limiter = rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true, legacyHeaders: false });
router.post('/', limiter, create); router.post('/join', limiter, join); router.get('/:code', read); export default router;
