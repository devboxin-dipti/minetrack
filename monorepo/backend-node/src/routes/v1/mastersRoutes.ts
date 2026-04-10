import { Router } from 'express';
import * as mastersController from '../../controllers/mastersController';
import { authenticate } from '../../middleware/auth';
import { requireMastersAccess } from '../../middleware/rbac';
import { upload } from '../../config/multer';

const router = Router();

router.use(authenticate);
router.use(requireMastersAccess);

const staffUpload = upload.fields([
  { name: 'license_scan', maxCount: 1 },
  { name: 'aadhar_scan', maxCount: 1 },
]);

const machineUpload = upload.fields([
  { name: 'insurance_scan', maxCount: 1 },
  { name: 'tax_scan', maxCount: 1 },
  { name: 'pollution_scan', maxCount: 1 },
  { name: 'fitness_scan', maxCount: 1 },
  { name: 'permit_scan', maxCount: 1 },
]);

router.get('/staff', mastersController.listStaff);
router.get('/staff/:id', mastersController.getStaff);
router.post('/staff', staffUpload, mastersController.createStaff);
router.put('/staff/:id', staffUpload, mastersController.updateStaff);
router.delete('/staff/:id', mastersController.deleteStaff);

router.get('/machines', mastersController.listMachines);
router.get('/machines/:id', mastersController.getMachine);
router.post('/machines', machineUpload, mastersController.createMachine);
router.put('/machines/:id', machineUpload, mastersController.updateMachine);
router.delete('/machines/:id', mastersController.deleteMachine);

router.get('/items', mastersController.listItems);
router.get('/items/:id', mastersController.getItem);
router.post('/items', mastersController.createItem);
router.put('/items/:id', mastersController.updateItem);
router.delete('/items/:id', mastersController.deleteItem);

router.get('/tyres', mastersController.listTyres);
router.get('/tyres/:id', mastersController.getTyre);
router.post('/tyres', mastersController.createTyre);
router.put('/tyres/:id', mastersController.updateTyre);
router.delete('/tyres/:id', mastersController.deleteTyre);

router.get('/casing-percent', mastersController.listCasing);
router.get('/casing-percent/:id', mastersController.getCasing);
router.post('/casing-percent', mastersController.createCasing);
router.put('/casing-percent/:id', mastersController.updateCasing);
router.delete('/casing-percent/:id', mastersController.deleteCasing);

router.get('/work', mastersController.listWork);
router.get('/work/:id', mastersController.getWork);
router.post('/work', mastersController.createWork);
router.put('/work/:id', mastersController.updateWork);
router.delete('/work/:id', mastersController.deleteWork);

export { router as mastersRoutes };
