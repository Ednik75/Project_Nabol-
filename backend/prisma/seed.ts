import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@optiview.com' },
    update: {},
    create: { nom: 'Admin', prenom: 'System', email: 'admin@optiview.com', passwordHash: adminHash, role: Role.ADMIN },
  });

  console.log(`Admin created: ${admin.email}`);

  const opticienHash = await bcrypt.hash('Opticien@1234', 12);
  const opticienUser = await prisma.user.upsert({
    where: { email: 'opticien@optiview.com' },
    update: {},
    create: { nom: 'Dupont', prenom: 'Jean', email: 'opticien@optiview.com', passwordHash: opticienHash, role: Role.OPTICIEN, telephone: '0612345678' },
  });

  let opticien = await prisma.opticien.findUnique({ where: { userId: opticienUser.id } });
  if (!opticien) {
    opticien = await prisma.opticien.create({
      data: { userId: opticienUser.id, magasinNom: 'Optique Vision Plus', adresse: '12 Rue de la Paix, Paris', siret: '12345678901234', verified: true },
    });
  }

  const clientHash = await bcrypt.hash('Client@1234', 12);
  await prisma.user.upsert({
    where: { email: 'client@optiview.com' },
    update: {},
    create: { nom: 'Martin', prenom: 'Sophie', email: 'client@optiview.com', passwordHash: clientHash, role: Role.CLIENT, telephone: '0698765432' },
  });

  const assurances = [
    { nom: 'MGEN', code: 'MGEN', tauxRemboursement: 70, plafond: 300 },
    { nom: 'Harmonie Mutuelle', code: 'HARMONIE', tauxRemboursement: 80, plafond: 400 },
    { nom: 'Malakoff Humanis', code: 'MALAKOFF', tauxRemboursement: 60, plafond: 250 },
    { nom: 'Axa Santé', code: 'AXA', tauxRemboursement: 75, plafond: 350 },
  ];

  for (const a of assurances) {
    await prisma.assurance.upsert({ where: { code: a.code }, update: {}, create: a });
  }

  const monturesData = [
    { nom: 'Classic Round', marque: 'RayBan', categorie: 'Adulte', couleur: 'Noir', forme: 'Ronde', prix: 189.99, stock: 15, images: [] as string[], description: 'Monture ronde classique en acétate' },
    { nom: 'Aviator Gold', marque: 'RayBan', categorie: 'Adulte', couleur: 'Or', forme: 'Aviateur', prix: 229.99, stock: 10, images: [] as string[], description: 'Monture aviateur dorée emblématique' },
    { nom: 'Square Pro', marque: 'Oakley', categorie: 'Adulte', couleur: 'Gris', forme: 'Carrée', prix: 259.99, stock: 8, images: [] as string[], description: 'Monture carrée sport moderne' },
    { nom: 'Cat Eye Chic', marque: 'Persol', categorie: 'Adulte', couleur: 'Écaille', forme: 'Papillon', prix: 199.99, stock: 12, images: [] as string[], description: 'Monture papillon élégante pour femme' },
    { nom: 'Kids Fun', marque: 'Safilo', categorie: 'Enfant', couleur: 'Bleu', forme: 'Ovale', prix: 89.99, stock: 20, images: [] as string[], description: 'Monture légère pour enfant' },
    { nom: 'Titanium Ultra', marque: 'Lindberg', categorie: 'Adulte', couleur: 'Argent', forme: 'Rectangulaire', prix: 349.99, stock: 5, images: [] as string[], description: 'Monture titanium ultra-légère' },
  ];

  for (const m of monturesData) {
    await prisma.monture.create({ data: { ...m, opticienId: opticien.id } });
  }

  console.log('Seed completed!');
  console.log('Admin: admin@optiview.com / Admin@1234');
  console.log('Opticien: opticien@optiview.com / Opticien@1234');
  console.log('Client: client@optiview.com / Client@1234');
}

main().catch(console.error).finally(() => prisma.$disconnect());
