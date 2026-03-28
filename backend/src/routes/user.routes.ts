import { Router } from 'express';
import { saveEssaiVirtuel, getEssaisVirtuels } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.post('/essais', authenticate, authorize('CLIENT'), upload.single('screenshot'), saveEssaiVirtuel);
router.get('/essais', authenticate, authorize('CLIENT'), getEssaisVirtuels);
export default router;
