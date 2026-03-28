import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import prisma from '../config/database';

export const saveEssaiVirtuel = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { montureId } = req.body;
    const screenshotUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const essai = await prisma.essaiVirtuel.create({ data: { clientId: req.user!.id, montureId, screenshotUrl } });
    sendSuccess(res, essai, 'Essai virtuel sauvegardé', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getEssaisVirtuels = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const essais = await prisma.essaiVirtuel.findMany({
      where: { clientId: req.user!.id },
      include: { monture: true },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, essais);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
