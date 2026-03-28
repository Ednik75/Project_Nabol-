import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { getGlobalStats } from '../services/stats.service';
import prisma from '../config/database';

export const getStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const stats = await getGlobalStats();
    sendSuccess(res, stats);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, page = '1', limit = '20' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = role ? { role: role as 'CLIENT' | 'OPTICIEN' | 'ADMIN' } : {};
    const [rawUsers, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
      prisma.user.count({ where }),
    ]);
    const users = rawUsers.map(({ passwordHash: _, ...u }) => u);
    sendSuccess(res, { users, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const toggleUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) { sendError(res, 'Utilisateur non trouvé', 404); return; }
    const raw = await prisma.user.update({ where: { id: req.params.id }, data: { actif: !user.actif } });
    const { passwordHash: _, ...updated } = raw;
    sendSuccess(res, updated, `Utilisateur ${updated.actif ? 'activé' : 'désactivé'}`);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const verifyOpticien = async (req: Request, res: Response): Promise<void> => {
  try {
    const opticien = await prisma.opticien.update({ where: { id: req.params.id }, data: { verified: true } });
    sendSuccess(res, opticien, 'Opticien vérifié');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const getAllOpticiens = async (_req: Request, res: Response): Promise<void> => {
  try {
    const raw = await prisma.opticien.findMany({ include: { user: true } });
    const opticiens = raw.map(o => { const { passwordHash: _, ...user } = o.user; return { ...o, user }; });
    sendSuccess(res, opticiens);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
