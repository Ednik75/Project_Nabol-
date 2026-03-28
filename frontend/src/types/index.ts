export type Role = 'CLIENT' | 'OPTICIEN' | 'ADMIN';

export type StatutCommande =
  | 'EN_ATTENTE' | 'VALIDEE' | 'EN_PREPARATION'
  | 'EXPEDIEE' | 'LIVREE' | 'REJETEE' | 'ANNULEE';

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  telephone?: string;
  adresse?: string;
  avatarUrl?: string;
  actif: boolean;
  createdAt: string;
  opticien?: Opticien;
}

export interface Opticien {
  id: string;
  userId: string;
  magasinNom: string;
  adresse: string;
  siret?: string;
  telephone?: string;
  logoUrl?: string;
  description?: string;
  verified: boolean;
}

export interface Monture {
  id: string;
  opticienId: string;
  nom: string;
  marque: string;
  categorie: string;
  couleur: string;
  forme: string;
  prix: number;
  stock: number;
  images: string[];
  description?: string;
  actif: boolean;
  createdAt: string;
  opticien?: { magasinNom: string; adresse: string; telephone?: string };
}

export interface Ordonnance {
  id: string;
  clientId: string;
  imageUrl?: string;
  sphereOD?: number;
  cylindreOD?: number;
  axeOD?: number;
  sphereOG?: number;
  cylindreOG?: number;
  axeOG?: number;
  addition?: number;
  datePrescription?: string;
  medecin?: string;
  verified: boolean;
  createdAt: string;
}

export interface Assurance {
  id: string;
  nom: string;
  code: string;
  tauxRemboursement: number;
  plafond?: number;
  actif: boolean;
}

export interface ClientAssurance {
  id: string;
  assuranceId: string;
  numerPolice: string;
  dateDebut: string;
  dateFin?: string;
  actif: boolean;
  assurance: Assurance;
}

export interface Commande {
  id: string;
  clientId: string;
  opticienId: string;
  montureId: string;
  ordonnanceId?: string;
  assuranceId?: string;
  statut: StatutCommande;
  montantTotal: number;
  montantAssurance: number;
  montantClient: number;
  notes?: string;
  trackingCode?: string;
  createdAt: string;
  updatedAt: string;
  monture?: Monture;
  opticien?: { magasinNom: string };
  ordonnance?: Ordonnance;
  assurance?: Assurance;
  client?: User;
}

export interface Notification {
  id: string;
  titre: string;
  message: string;
  lu: boolean;
  type: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}
