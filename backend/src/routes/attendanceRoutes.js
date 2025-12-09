import { Router } from 'express';
import { body, query } from 'express-validator';
import { getAttendanceForDate, checkIn, checkOut } from '../controllers/attendanceController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  [
    query('date').optional().isISO8601().withMessage('date must be ISO8601 formatted'),
    query('userId').optional().isMongoId().withMessage('userId must be a valid id'),
  ],
  validateRequest,
  getAttendanceForDate
);

router.post(
  '/check-in',
  [
    body('timestamp').optional().isISO8601().withMessage('timestamp must be ISO8601 formatted'),
  ],
  validateRequest,
  checkIn
);

router.post(
  '/check-out',
  [
    body('timestamp').optional().isISO8601().withMessage('timestamp must be ISO8601 formatted'),
  ],
  validateRequest,
  checkOut
);

export default router;

