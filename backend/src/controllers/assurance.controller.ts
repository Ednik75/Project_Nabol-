import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import prisma from '../config/database';

export const getAllAssurances = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assurances = await prisma.assurance.findMany({ where: { actif: true } });
    sendSuccess(res, assurances);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const addClientAssurance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { assuranceId, numerPolice, dateDebut, dateFin } = req.body;
    const existing = await prisma.clientAssurance.findUnique({ where: { clientId_assuranceId: { clientId: req.user!.id, assuranceId } } });
    if (existing) { sendError(res, 'Assurance déjà liée', 400); return; }
    const ca = await prisma.clientAssurance.create({ data: { clientId: req.user!.id, assuranceId, numerPolice, dateDebut: new Date(dateDebut), dateFin: dateFin ? new Date(dateFin) : undefined }, include: { assurance: true } });
    sendSuccess(res, ca, 'Assurance ajoutée', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const createAssurance = async (req: Request, res: Response): Promise<void> => {
  try {
    const assurance = await prisma.assurance.create({ data: req.body });
    sendSuccess(res, assurance, 'Assurance créée', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const updateAssurance = async (req: Request, res: Response): Promise<void> => {
  try {
    const assurance = await prisma.assurance.update({ where: { id: req.params.id }, data: req.body });
    sendSuccess(res, assurance, 'Assurance mise à jour');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
