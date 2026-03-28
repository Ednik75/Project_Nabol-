import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import prisma from '../config/database';

export const getAllMontures = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categorie, forme, couleur, marque, minPrix, maxPrix, search, opticienId, page = '1', limit = '12' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: Record<string, unknown> = { actif: true };
    if (categorie) where.categorie = categorie;
    if (forme) where.forme = forme;
    if (couleur) where.couleur = couleur;
    if (marque) where.marque = marque;
    if (opticienId) where.opticienId = opticienId;
    if (minPrix || maxPrix) where.prix = { gte: minPrix ? Number(minPrix) : undefined, lte: maxPrix ? Number(maxPrix) : undefined };
    if (search) where.OR = [{ nom: { contains: search as string, mode: 'insensitive' } }, { marque: { contains: search as string, mode: 'insensitive' } }];

    const [montures, total] = await Promise.all([
      prisma.monture.findMany({ where, include: { opticien: { select: { magasinNom: true, adresse: true } } }, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
      prisma.monture.count({ where }),
    ]);

    sendSuccess(res, { montures, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getMontureById = async (req: Request, res: Response): Promise<void> => {
  try {
    const monture = await prisma.monture.findUnique({
      where: { id: req.params.id },
      include: { opticien: { select: { magasinNom: true, adresse: true, telephone: true } } },
    });
    if (!monture) { sendError(res, 'Monture non trouvée', 404); return; }
    sendSuccess(res, monture);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const createMonture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien) { sendError(res, 'Opticien non trouvé', 404); return; }

    const images = req.files ? (req.files as Express.Multer.File[]).map(f => `/uploads/${f.filename}`) : [];
    const monture = await prisma.monture.create({
      data: { ...req.body, prix: Number(req.body.prix), stock: Number(req.body.stock), opticienId: opticien.id, images },
    });
    sendSuccess(res, monture, 'Monture créée', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const updateMonture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien) { sendError(res, 'Non autorisé', 403); return; }

    const monture = await prisma.monture.findFirst({ where: { id: req.params.id, opticienId: opticien.id } });
    if (!monture) { sendError(res, 'Monture non trouvée', 404); return; }

    const updated = await prisma.monture.update({
      where: { id: req.params.id },
      data: { ...req.body, prix: req.body.prix ? Number(req.body.prix) : undefined, stock: req.body.stock ? Number(req.body.stock) : undefined },
    });
    sendSuccess(res, updated, 'Monture mise à jour');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const deleteMonture = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien) { sendError(res, 'Non autorisé', 403); return; }

    await prisma.monture.update({ where: { id: req.params.id }, data: { actif: false } });
    sendSuccess(res, null, 'Monture supprimée');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getOpticienMontures = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.findUnique({ where: { userId: req.user!.id } });
    if (!opticien) { sendError(res, 'Opticien non trouvé', 404); return; }
    const montures = await prisma.monture.findMany({ where: { opticienId: opticien.id }, orderBy: { createdAt: 'desc' } });
    sendSuccess(res, montures);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getPublicOpticiens = async (_req: Request, res: Response): Promise<void> => {
  try {
    const opticiens = await prisma.opticien.findMany({
      where: { verified: true },
      select: { id: true, magasinNom: true, adresse: true, description: true, logoUrl: true },
      orderBy: { magasinNom: 'asc' },
    });
    sendSuccess(res, opticiens);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
