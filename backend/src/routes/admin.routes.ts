import { Router } from 'express';
import { getStats, getUsers, toggleUserStatus, verifyOpticien, getAllOpticiens } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();
router.use(authenticate, authorize('ADMIN'));
router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/opticiens', getAllOpticiens);
router.put('/opticiens/:id/verify', verifyOpticien);
export default router;
