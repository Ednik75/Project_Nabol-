/**
 * Service Orange Money
 *
 * Actuellement en mode SIMULATION.
 * Pour brancher l'API officielle Orange Money, remplacer le bloc TODO ci-dessous.
 * Documentation : https://developer.orange.com/apis/om-webpay-bf/getting-started
 */

export interface OrangeMoneyRequest {
  montant: number;
  telephone: string;
  reference: string;
  description: string;
}

export interface OrangeMoneyResponse {
  success: boolean;
  transactionId?: string;
  paymentUrl?: string;
  message: string;
}

export const initierPaiementOrangeMoney = async (
  request: OrangeMoneyRequest
): Promise<OrangeMoneyResponse> => {

  // ─── TODO : Intégration API Orange Money ──────────────────────────────────
  // import axios from 'axios';
  //
  // // Étape 1 : obtenir un token d'accès
  // const tokenRes = await axios.post(
  //   `${process.env.ORANGE_MONEY_API_URL}/oauth/v3/token`,
  //   'grant_type=client_credentials',
  //   {
  //     headers: {
  //       Authorization: `Basic ${Buffer.from(
  //         `${process.env.ORANGE_MONEY_CLIENT_ID}:${process.env.ORANGE_MONEY_CLIENT_SECRET}`
  //       ).toString('base64')}`,
  //       'Content-Type': 'application/x-www-form-urlencoded',
  //     },
  //   }
  // );
  // const accessToken = tokenRes.data.access_token;
  //
  // // Étape 2 : initier le paiement
  // const payRes = await axios.post(
  //   `${process.env.ORANGE_MONEY_API_URL}/orange-money-webpay/v1/webpayment`,
  //   {
  //     merchant_key: process.env.ORANGE_MONEY_MERCHANT_KEY,
  //     currency: process.env.ORANGE_MONEY_CURRENCY || 'XOF',
  //     order_id: request.reference,
  //     amount: request.montant,
  //     return_url: `${process.env.FRONTEND_URL}/paiement/retour`,
  //     cancel_url: `${process.env.FRONTEND_URL}/paiement/annule`,
  //     notif_url: `${process.env.BACKEND_URL}/api/paiements/webhook/orange`,
  //     lang: 'fr',
  //     reference: request.reference,
  //   },
  //   { headers: { Authorization: `Bearer ${accessToken}` } }
  // );
  //
  // return {
  //   success: true,
  //   transactionId: payRes.data.pay_token,
  //   paymentUrl: payRes.data.payment_url,
  //   message: 'Redirection vers Orange Money',
  // };
  // ─────────────────────────────────────────────────────────────────────────

  // SIMULATION (à retirer une fois l'API branchée)
  await new Promise(r => setTimeout(r, 800)); // simuler latence réseau

  const echouer = request.telephone === '0000000000';
  if (echouer) {
    return { success: false, message: 'Solde insuffisant (simulation)' };
  }

  return {
    success: true,
    transactionId: `OM-${Date.now()}-${request.reference.slice(-6)}`,
    message: 'Paiement Orange Money confirmé',
  };
};
