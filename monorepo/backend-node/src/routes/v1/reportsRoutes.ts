import { Router } from 'express';
import * as reportsController from '../../controllers/reportsController';
import { authenticate } from '../../middleware/auth';
import { requireReportWrite } from '../../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/opening-reading', reportsController.getOpeningReading);
router.get('/opening-stock', reportsController.getOpeningStock);

router.get('/attendance', reportsController.getAttendance);
router.post('/attendance', requireReportWrite, reportsController.postAttendance);

router.get('/vehicle-work', reportsController.getVehicleWork);
router.post('/vehicle-work', requireReportWrite, reportsController.postVehicleWork);

router.get('/machine-work', reportsController.getMachineWork);
router.post('/machine-work', requireReportWrite, reportsController.postMachineWork);

router.get('/mines-daily', reportsController.getMinesDaily);
router.post('/mines-daily', requireReportWrite, reportsController.postMinesDaily);

router.get('/crusher-site', reportsController.getCrusherSite);
router.post('/crusher-site', requireReportWrite, reportsController.postCrusherSite);

router.get('/diesel-tanker', reportsController.getDieselTanker);
router.post('/diesel-tanker', requireReportWrite, reportsController.postDieselTanker);

router.get('/maintenance', reportsController.getMaintenance);
router.post('/maintenance', requireReportWrite, reportsController.postMaintenance);

export { router as reportsRoutes };
