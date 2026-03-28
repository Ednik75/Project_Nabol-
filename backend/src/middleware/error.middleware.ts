import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.utils';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error(err.stack);
  const statusCode = (err as { statusCode?: number }).statusCode || 500;
  sendError(res, err.message || 'Erreur interne du serveur', statusCode);
};

export const notFound = (_req: Request, res: Response): void => {
  sendError(res, 'Route non trouvée', 404);
};
