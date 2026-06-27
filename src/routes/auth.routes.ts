import { Router } from 'express';
import { signup, login, createAdmin, adminLogin } from '../controllers/auth.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.post('/admin/login', authLimiter, adminLogin);
router.post('/admin/create', verifyToken, requireAdmin, createAdmin);

export default router;