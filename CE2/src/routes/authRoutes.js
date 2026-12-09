import { Router } from 'express';
import { register, login, demoLogin, getCurrentUser } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

/**
 * Authentication API routes mounted under /api/auth.
 * Public: POST /register, POST /login, POST /demo.
 * Protected: GET /me (requires Bearer JWT).
 */
const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/demo', demoLogin);
router.get('/me', requireAuth, getCurrentUser);

export default router;
