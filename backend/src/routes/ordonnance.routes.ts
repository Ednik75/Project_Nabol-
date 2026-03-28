import { Router } from 'express';
import { uploadOrdonnance, getClientOrdonnances, updateOrdonnance } from '../controllers/ordonnance.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.post('/upload', authenticate, authorize('CLIENT'), upload.single('ordonnance'), uploadOrdonnance);
router.get('/', authenticate, authorize('CLIENT'), getClientOrdonnances);
router.put('/:id', authenticate, authorize('CLIENT'), updateOrdonnance);
export default router;
