import { Router } from 'express';
import { authRoutes } from './authRoutes';
import { usersRoutes } from './usersRoutes';
import { sitesRoutes } from './sitesRoutes';
import { mastersRoutes } from './mastersRoutes';
import { reportsRoutes } from './reportsRoutes';
import { pdfRoutes } from './pdfRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use(usersRoutes);
router.use(sitesRoutes);
router.use('/masters', mastersRoutes);
router.use('/reports', reportsRoutes);
router.use('/pdf', pdfRoutes);

export { router as v1Router };
