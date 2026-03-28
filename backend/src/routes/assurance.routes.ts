import { Router } from 'express';
import { getAllAssurances, addClientAssurance, createAssurance, updateAssurance } from '../controllers/assurance.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();
router.get('/', getAllAssurances);
router.post('/client', authenticate, authorize('CLIENT'), addClientAssurance);
router.post('/', authenticate, authorize('ADMIN'), createAssurance);
router.put('/:id', authenticate, authorize('ADMIN'), updateAssurance);
export default router;
