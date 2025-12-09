import { Router } from 'express';
import { body } from 'express-validator';
import { login, currentUser, verifyOtp } from '../controllers/authController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post(
  '/verify-otp',
  [
    body('code').trim().notEmpty().withMessage('Code is required'),
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
    body('phone').optional().trim(),
    body('name').optional().trim(),
    body('role').optional().isIn(['farmer', 'podLeader']).withMessage('Invalid role'),
  ],
  validateRequest,
  verifyOtp
);

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  login
);

router.get('/me', requireAuth, currentUser);

export default router;

