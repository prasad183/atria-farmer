import { Router } from 'express';
import { body, query } from 'express-validator';
import { listTasks, getTask, createTask, updateTaskStatus } from '../controllers/taskController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  [
    query('status').optional().isIn(['pending', 'inProgress', 'completed']).withMessage('Invalid status filter'),
    query('date').optional().isISO8601().withMessage('date must be in ISO8601 format'),
    query('assignedTo').optional().isMongoId().withMessage('assignedTo must be a valid id'),
  ],
  validateRequest,
  listTasks
);

router.get('/:id', getTask);

router.post(
  '/',
  requireRole('podLeader', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('assignedTo').notEmpty().withMessage('assignedTo is required'),
    body('status').optional().isIn(['pending', 'inProgress', 'completed']).withMessage('Invalid status'),
    body('scheduledDate').optional().isISO8601().withMessage('scheduledDate must be a valid date'),
    body('materials').optional().isArray().withMessage('materials must be an array'),
    body('instructions').optional().isArray().withMessage('instructions must be an array'),
    body('durationMinutes').optional().isInt({ min: 0 }).withMessage('durationMinutes must be a positive integer'),
  ],
  validateRequest,
  createTask
);

router.patch(
  '/:id/status',
  [
    body('status').isIn(['pending', 'inProgress', 'completed']).withMessage('Invalid status'),
  ],
  validateRequest,
  updateTaskStatus
);

export default router;

