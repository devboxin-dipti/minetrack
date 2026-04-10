import { Router } from 'express';
import * as userController from '../../controllers/userController';
import { authenticate } from '../../middleware/auth';
import { requireUserManagement } from '../../middleware/rbac';

const router = Router();

router.use(authenticate);
router.use(requireUserManagement);

router.get('/users', userController.getUsers);
router.get('/users/:userId', userController.getUser);
router.post('/users', userController.createUser);
router.put('/users/:userId', userController.updateUser);
router.delete('/users/:userId', userController.deleteUser);

export { router as usersRoutes };
