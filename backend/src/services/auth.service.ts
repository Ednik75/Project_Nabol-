import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password.utils';
import { signToken } from '../utils/jwt.utils';
import { Role } from '@prisma/client';

export interface RegisterData {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role?: Role;
  telephone?: string;
  magasinNom?: string;
  adresse?: string;
  siret?: string;
}

export const registerUser = async (data: RegisterData) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error('Cet email est déjà utilisé');

  const passwordHash = await hashPassword(data.password);
  const role = data.role || Role.CLIENT;

  const user = await prisma.user.create({
    data: {
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      passwordHash,
      role,
      telephone: data.telephone,
      adresse: data.adresse,
    },
  });

  if (role === Role.OPTICIEN && data.magasinNom) {
    await prisma.opticien.create({
      data: {
        userId: user.id,
        magasinNom: data.magasinNom,
        adresse: data.adresse || '',
        siret: data.siret,
      },
    });
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  const { passwordHash: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { opticien: true },
  });
  if (!user || !user.actif) throw new Error('Identifiants invalides');

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new Error('Identifiants invalides');

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  const { passwordHash: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};
