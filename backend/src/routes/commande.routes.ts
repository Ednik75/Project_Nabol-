import { Router } from 'express';
import { createCommande, getClientCommandes, getOpticienCommandes, updateCommandeStatut, trackCommande } from '../controllers/commande.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();
router.post('/', authenticate, authorize('CLIENT'), createCommande);
router.get('/client', authenticate, authorize('CLIENT'), getClientCommandes);
router.get('/opticien', authenticate, authorize('OPTICIEN'), getOpticienCommandes);
router.put('/:id/statut', authenticate, authorize('OPTICIEN'), updateCommandeStatut);
router.get('/track/:trackingCode', authenticate, trackCommande);
export default router;
