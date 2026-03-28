import prisma from '../config/database';

export const getGlobalStats = async () => {
  const [totalUsers, totalOpticiens, totalCommandes, totalMontures] = await Promise.all([
    prisma.user.count({ where: { role: 'CLIENT' } }),
    prisma.opticien.count(),
    prisma.commande.count(),
    prisma.monture.count({ where: { actif: true } }),
  ]);

  const commandesByStatus = await prisma.commande.groupBy({
    by: ['statut'],
    _count: { statut: true },
  });

  const revenueResult = await prisma.commande.aggregate({
    _sum: { montantTotal: true },
    where: { statut: { in: ['LIVREE', 'EXPEDIEE'] } },
  });

  return {
    totalUsers,
    totalOpticiens,
    totalCommandes,
    totalMontures,
    commandesByStatus,
    totalRevenue: revenueResult._sum.montantTotal || 0,
  };
};
