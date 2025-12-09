import { Router } from 'express';
import { body } from 'express-validator';
import { listIncidents, createIncident } from '../controllers/incidentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

const router = Router();

router.use(requireAuth);

router.get('/', listIncidents);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('description').isLength({ max: 500 }).withMessage('Description must be 500 characters or fewer'),
    body('severity').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid severity value'),
    body('photoUrl').optional().isString().withMessage('photoUrl must be a string'),
  ],
  validateRequest,
  createIncident
);

export default router;

