import { Router } from 'express';
import * as pdfController from '../../controllers/pdfController';
import { authenticate } from '../../middleware/auth';
import { requireMastersAccess } from '../../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/daily-report', pdfController.getDailyReportPdf);
router.post('/send-whatsapp', requireMastersAccess, pdfController.postSendWhatsapp);
router.post('/send-telegram', requireMastersAccess, pdfController.postSendTelegram);

export { router as pdfRoutes };
