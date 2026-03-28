import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import { traiterPaiementCarte } from '../services/paiement/carte.service';
import { initierPaiementOrangeMoney } from '../services/paiement/orange-money.service';
import { createNotification } from '../services/notification.service';
import prisma from '../config/database';

export const initierPaiement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { commandeId, methode, telephone, numeroCarte, expiration, cvv, nomTitulaire } = req.body;

    const commande = await prisma.commande.findFirst({
      where: { id: commandeId, clientId: req.user!.id },
    });
    if (!commande) { sendError(res, 'Commande introuvable', 404); return; }

    const paiementExistant = await prisma.paiement.findUnique({ where: { commandeId } });
    if (paiementExistant?.statut === 'PAYE') {
      sendError(res, 'Cette commande est déjà payée', 400); return;
    }

    const montant = Number(commande.montantClient);
    const reference = commande.trackingCode || commandeId;
    let result: { success: boolean; transactionId?: string; message: string; derniers4Chiffres?: string };

    if (methode === 'ORANGE_MONEY') {
      if (!telephone) { sendError(res, 'Numéro de téléphone requis', 400); return; }
      result = await initierPaiementOrangeMoney({
        montant,
        telephone,
        reference,
        description: `Commande OptiView ${reference}`,
      });
    } else if (methode === 'CARTE_BANCAIRE') {
      if (!numeroCarte || !expiration || !cvv || !nomTitulaire) {
        sendError(res, 'Informations de carte incomplètes', 400); return;
      }
      result = await traiterPaiementCarte({ montant, numeroCarte, expiration, cvv, nomTitulaire, reference });
    } else {
      sendError(res, 'Méthode de paiement invalide', 400); return;
    }

    const statutPaiement = result.success ? 'PAYE' : 'ECHEC';

    const paiement = await prisma.paiement.upsert({
      where: { commandeId },
      update: {
        methode,
        statut: statutPaiement,
        reference: result.transactionId,
        telephone: methode === 'ORANGE_MONEY' ? telephone : null,
        derniers4Chiffres: result.derniers4Chiffres,
        nomTitulaire: methode === 'CARTE_BANCAIRE' ? nomTitulaire : null,
        messageErreur: result.success ? null : result.message,
      },
      create: {
        commandeId,
        methode,
        montant,
        statut: statutPaiement,
        reference: result.transactionId,
        telephone: methode === 'ORANGE_MONEY' ? telephone : null,
        derniers4Chiffres: result.derniers4Chiffres,
        nomTitulaire: methode === 'CARTE_BANCAIRE' ? nomTitulaire : null,
        messageErreur: result.success ? null : result.message,
      },
    });

    if (result.success) {
      await createNotification(
        req.user!.id,
        'Paiement confirmé',
        `Votre paiement de ${montant.toFixed(2)} € pour la commande ${reference} a été accepté.`,
        'PAIEMENT'
      );
    }

    if (!result.success) {
      sendError(res, result.message, 402);
      return;
    }

    sendSuccess(res, { paiement, message: result.message }, 'Paiement traité avec succès');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getPaiementCommande = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const commande = await prisma.commande.findFirst({
      where: { id: req.params.commandeId, clientId: req.user!.id },
    });
    if (!commande) { sendError(res, 'Commande introuvable', 404); return; }

    const paiement = await prisma.paiement.findUnique({ where: { commandeId: req.params.commandeId } });
    sendSuccess(res, paiement);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

// Webhook Orange Money (appelé par Orange quand le paiement est confirmé côté mobile)
export const webhookOrangeMoney = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // TODO: Vérifier la signature du webhook Orange
    // const signature = req.headers['x-orange-signature'];
    // if (!verifierSignatureOrange(signature, req.body)) { sendError(res, 'Signature invalide', 401); return; }

    const { order_id, status, pay_token } = req.body;
    if (!order_id) { sendError(res, 'order_id manquant', 400); return; }

    const commande = await prisma.commande.findFirst({ where: { trackingCode: order_id } });
    if (!commande) { sendError(res, 'Commande introuvable', 404); return; }

    const statutPaiement = status === 'SUCCESS' ? 'PAYE' : 'ECHEC';
    await prisma.paiement.update({
      where: { commandeId: commande.id },
      data: { statut: statutPaiement, reference: pay_token },
    });

    if (statutPaiement === 'PAYE') {
      await createNotification(commande.clientId, 'Paiement Orange Money confirmé', `Votre paiement pour la commande ${order_id} a été confirmé.`, 'PAIEMENT');
    }

    res.json({ status: 'ok' });
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
