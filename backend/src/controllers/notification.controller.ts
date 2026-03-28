import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendError } from '../utils/response.utils';
import prisma from '../config/database';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' }, take: 50 });
    sendSuccess(res, notifications);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.notification.updateMany({ where: { userId: req.user!.id, lu: false }, data: { lu: true } });
    sendSuccess(res, null, 'Notifications marquées comme lues');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
