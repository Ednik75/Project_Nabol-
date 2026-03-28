/**
 * Service Paiement par Carte Bancaire
 *
 * Actuellement en mode SIMULATION.
 * Pour brancher Stripe (recommandé), remplacer le bloc TODO ci-dessous.
 * npm install stripe  →  https://stripe.com/docs/api
 */

export interface CarteRequest {
  montant: number;
  numeroCarte: string;
  expiration: string; // MM/AA
  cvv: string;
  nomTitulaire: string;
  reference: string;
}

export interface CarteResponse {
  success: boolean;
  transactionId?: string;
  derniers4Chiffres?: string;
  message: string;
}

export const traiterPaiementCarte = async (
  request: CarteRequest
): Promise<CarteResponse> => {

  // ─── TODO : Intégration Stripe ────────────────────────────────────────────
  // import Stripe from 'stripe';
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  //
  // const paymentIntent = await stripe.paymentIntents.create({
  //   amount: Math.round(request.montant * 100), // en centimes
  //   currency: 'eur',
  //   payment_method_data: {
  //     type: 'card',
  //     card: {
  //       number: request.numeroCarte.replace(/\s/g, ''),
  //       exp_month: Number(request.expiration.split('/')[0]),
  //       exp_year: Number(`20${request.expiration.split('/')[1]}`),
  //       cvc: request.cvv,
  //     },
  //     billing_details: { name: request.nomTitulaire },
  //   },
  //   confirm: true,
  //   metadata: { reference: request.reference },
  // });
  //
  // return {
  //   success: paymentIntent.status === 'succeeded',
  //   transactionId: paymentIntent.id,
  //   derniers4Chiffres: request.numeroCarte.slice(-4),
  //   message: paymentIntent.status === 'succeeded' ? 'Paiement accepté' : 'Paiement refusé',
  // };
  // ─────────────────────────────────────────────────────────────────────────

  // SIMULATION (à retirer une fois Stripe branché)
  await new Promise(r => setTimeout(r, 600));

  const numeroNormalise = request.numeroCarte.replace(/\s/g, '');

  if (numeroNormalise.startsWith('0000')) {
    return { success: false, message: 'Carte refusée par la banque (simulation)' };
  }
  if (numeroNormalise.length < 16) {
    return { success: false, message: 'Numéro de carte invalide' };
  }

  const [mois, annee] = request.expiration.split('/');
  const expDate = new Date(2000 + Number(annee), Number(mois) - 1);
  if (expDate < new Date()) {
    return { success: false, message: 'Carte expirée' };
  }

  return {
    success: true,
    transactionId: `CB-${Date.now()}-${numeroNormalise.slice(-4)}`,
    derniers4Chiffres: numeroNormalise.slice(-4),
    message: 'Paiement par carte accepté',
  };
};
