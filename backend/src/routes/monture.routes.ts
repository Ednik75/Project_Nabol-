import { Router } from 'express';
import { getAllMontures, getMontureById, createMonture, updateMonture, deleteMonture, getOpticienMontures, getPublicOpticiens } from '../controllers/monture.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.get('/', getAllMontures);
router.get('/opticiens/liste', getPublicOpticiens);
router.get('/opticien', authenticate, authorize('OPTICIEN'), getOpticienMontures);
router.get('/:id', getMontureById);
router.post('/', authenticate, authorize('OPTICIEN'), upload.array('images', 5), createMonture);
router.put('/:id', authenticate, authorize('OPTICIEN'), upload.array('images', 5), updateMonture);
router.delete('/:id', authenticate, authorize('OPTICIEN'), deleteMonture);
export default router;
