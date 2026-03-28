import { Router } from 'express';
import { initierPaiement, getPaiementCommande, webhookOrangeMoney } from '../controllers/paiement.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

router.post('/initier', authenticate, authorize('CLIENT'), initierPaiement);
router.get('/commande/:commandeId', authenticate, authorize('CLIENT'), getPaiementCommande);
router.post('/webhook/orange', webhookOrangeMoney); // appelé par Orange, pas de JWT

export default router;
