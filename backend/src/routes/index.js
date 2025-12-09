import { Router } from 'express';
import authRoutes from './authRoutes.js';
import taskRoutes from './taskRoutes.js';
import incidentRoutes from './incidentRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/incidents', incidentRoutes);
router.use('/attendance', attendanceRoutes);

export default router;

