/**
 * API routes — single `/api/v1` prefix from app.ts (no nested `/v1`).
 */

import { Router } from 'express';
import { v1Router } from './v1';

const router = Router();

router.use('/', v1Router);

export { router as routes };
