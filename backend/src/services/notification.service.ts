import prisma from '../config/database';

export const createNotification = async (userId: string, titre: string, message: string, type = 'INFO') => {
  return prisma.notification.create({
    data: { userId, titre, message, type },
  });
};

export const notifyCommandeStatus = async (clientId: string, statut: string, trackingCode?: string) => {
  const messages: Record<string, { titre: string; message: string }> = {
    VALIDEE: { titre: 'Commande validée', message: `Votre commande ${trackingCode || ''} a été validée par l'opticien.` },
    REJETEE: { titre: 'Commande rejetée', message: `Votre commande ${trackingCode || ''} a été rejetée. Contactez votre opticien.` },
    EN_PREPARATION: { titre: 'En préparation', message: `Votre commande ${trackingCode || ''} est en cours de préparation.` },
    EXPEDIEE: { titre: 'Commande expédiée', message: `Votre commande ${trackingCode || ''} a été expédiée.` },
    LIVREE: { titre: 'Commande livrée', message: `Votre commande ${trackingCode || ''} a été livrée.` },
  };
  const notif = messages[statut];
  if (notif) await createNotification(clientId, notif.titre, notif.message, 'COMMANDE');
};
