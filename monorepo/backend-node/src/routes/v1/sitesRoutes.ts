import { Router } from 'express';
import * as sitesController from '../../controllers/sitesController';
import { authenticate } from '../../middleware/auth';
import { requireMastersAccess } from '../../middleware/rbac';

const router = Router();

router.get('/sites', authenticate, sitesController.listSites);
router.get('/sites/:id', authenticate, sitesController.getSite);
router.post('/sites', authenticate, requireMastersAccess, sitesController.createSite);
router.put('/sites/:id', authenticate, requireMastersAccess, sitesController.updateSite);
router.delete('/sites/:id', authenticate, requireMastersAccess, sitesController.deleteSite);

export { router as sitesRoutes };
