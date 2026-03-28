import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import { extractOrdonnanceData } from '../services/ocr.service';
import prisma from '../config/database';
import path from 'path';

export const uploadOrdonnance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) { sendError(res, 'Aucun fichier fourni', 400); return; }
    const imageUrl = `/uploads/${req.file.filename}`;
    const imagePath = path.join(process.cwd(), process.env.UPLOAD_DIR || 'uploads', req.file.filename);

    let ocrData = { rawText: '' };
    try { ocrData = await extractOrdonnanceData(imagePath); } catch { /* OCR optional */ }

    const ordonnance = await prisma.ordonnance.create({
      data: {
        clientId: req.user!.id,
        imageUrl,
        rawOcrText: ocrData.rawText,
        sphereOD: (ocrData as { sphereOD?: number }).sphereOD,
        cylindreOD: (ocrData as { cylindreOD?: number }).cylindreOD,
        axeOD: (ocrData as { axeOD?: number }).axeOD,
        sphereOG: (ocrData as { sphereOG?: number }).sphereOG,
        cylindreOG: (ocrData as { cylindreOG?: number }).cylindreOG,
        axeOG: (ocrData as { axeOG?: number }).axeOG,
        addition: (ocrData as { addition?: number }).addition,
        medecin: (ocrData as { medecin?: string }).medecin,
      },
    });
    sendSuccess(res, ordonnance, 'Ordonnance uploadée', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getClientOrdonnances = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ordonnances = await prisma.ordonnance.findMany({
      where: { clientId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, ordonnances);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const updateOrdonnance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ordonnance = await prisma.ordonnance.findFirst({ where: { id: req.params.id, clientId: req.user!.id } });
    if (!ordonnance) { sendError(res, 'Ordonnance non trouvée', 404); return; }
    const updated = await prisma.ordonnance.update({ where: { id: req.params.id }, data: req.body });
    sendSuccess(res, updated, 'Ordonnance mise à jour');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
