import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { registerUser, loginUser } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/database';

export const registerValidation = [
  body('nom').trim().notEmpty().withMessage('Le nom est requis'),
  body('prenom').trim().notEmpty().withMessage('Le prénom est requis'),
  body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères'),
  body('role').optional().isIn(['CLIENT', 'OPTICIEN']).withMessage('Rôle invalide'),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
  body('password').notEmpty().withMessage('Le mot de passe est requis'),
];

export const register = async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    sendError(res, 'Données invalides', 422, errors.array());
    return;
  }
  try {
    const result = await registerUser(req.body);
    sendSuccess(res, result, 'Compte créé avec succès', 201);
  } catch (err) {
    sendError(res, (err as Error).message, 400);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    sendError(res, 'Données invalides', 422, errors.array());
    return;
  }
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    sendSuccess(res, result, 'Connexion réussie');
  } catch (err) {
    sendError(res, (err as Error).message, 401);
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { opticien: true, assurances: { include: { assurance: true } } },
    });
    if (!user) { sendError(res, 'Utilisateur non trouvé', 404); return; }
    const { passwordHash: _, ...userSafe } = user;
    sendSuccess(res, userSafe);
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { nom, prenom, telephone, adresse } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { nom, prenom, telephone, adresse },
    });
    const { passwordHash: _, ...userSafe } = user;
    sendSuccess(res, userSafe, 'Profil mis à jour');
  } catch (err) {
    sendError(res, (err as Error).message, 500);
  }
};
