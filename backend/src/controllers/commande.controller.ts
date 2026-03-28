import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import { notifyCommandeStatus } from '../services/notification.service';
import prisma from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export const createCommande = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { montureId, ordonnanceId, assuranceId, notes } = req.body;
    const monture = await prisma.monture.findUnique({ where: { id: montureId } });
    if (!monture) { sendError(res, 'Monture non trouvée', 404); return; }

    let montantAssurance = 0;
    if (assuranceId) {
      const assurance = await prisma.assurance.findUnique({ where: { id: assuranceId } });
      if (assurance) montantAssurance = Number(monture.prix) * Number(assurance.tauxRemboursement) / 100;
    }

    const montantTotal = Number(monture.prix);
    const montantClient = montantTotal - montantAssurance;
    const trackingCode = `OPT-${uuidv4().substring(0, 8).toUpperCase()}`;

    const commande = await prisma.commande.create({
      data: { clientId: req.user!.id, opticienId: monture.opticienId, montureId, ordonnanceId, assuranceId, notes, montantTotal, montantAssurance, montantClient, trackingCode },
      include: { monture: true, opticien: true, ordonnance: true, assurance: true },
    });
    sendSuccess(res, commande, 'Commande créée', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getClientCommandes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const commandes = await prisma.commande.findMany({
      where: { clientId: req.user!.id },
      include: { monture: true, opticien: { select: { magasinNom: true } }, ordonnance: true, assurance: true },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, commandes);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getOpticienCommandes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien) { sendError(res, 'Opticien non trouvé', 404); return; }
    const commandes = await prisma.commande.findMany({
      where: { opticienId: opticien.id },
      include: { monture: true, client: true, ordonnance: true, assurance: true },
      orderBy: { createdAt: 'desc' },
    });
    const safe = commandes.map(c => { const { passwordHash: _, ...client } = c.client; return { ...c, client }; });
    sendSuccess(res, safe);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const updateCommandeStatut = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { statut, notes } = req.body;
    const commande = await prisma.commande.findUnique({ where: { id: req.params.id } });
    if (!commande) { sendError(res, 'Commande non trouvée', 404); return; }

    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien || commande.opticienId !== opticien.id) { sendError(res, 'Non autorisé', 403); return; }

    const updated = await prisma.commande.update({ where: { id: req.params.id }, data: { statut, notes } });
    await notifyCommandeStatus(commande.clientId, statut, commande.trackingCode || undefined);
    sendSuccess(res, updated, 'Statut mis à jour');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const trackCommande = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const commande = await prisma.commande.findFirst({
      where: { trackingCode: req.params.trackingCode, clientId: req.user!.id },
      include: { monture: true, opticien: { select: { magasinNom: true, telephone: true } } },
    });
    if (!commande) { sendError(res, 'Commande non trouvée', 404); return; }
    sendSuccess(res, commande);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
