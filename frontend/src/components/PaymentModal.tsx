import { useState, FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, CreditCard, Smartphone, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import api from '@/lib/api';
import { Commande } from '@/types';
import toast from 'react-hot-toast';

interface Props {
  commande: Commande;
  onClose: () => void;
  onSuccess: () => void;
}

type Methode = 'CARTE_BANCAIRE' | 'ORANGE_MONEY';

export default function PaymentModal({ commande, onClose, onSuccess }: Props) {
  const qc = useQueryClient();
  const [methode, setMethode] = useState<Methode>('CARTE_BANCAIRE');
  const [statut, setStatut] = useState<'form' | 'success' | 'error'>('form');
  const [errMsg, setErrMsg] = useState('');

  // Carte bancaire
  const [numeroCarte, setNumeroCarte] = useState('');
  const [expiration, setExpiration] = useState('');
  const [cvv, setCvv] = useState('');
  const [nomTitulaire, setNomTitulaire] = useState('');

  // Orange Money
  const [telephone, setTelephone] = useState('');

  const montant = Number(commande.montantClient);

  const formatCarte = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiration = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const payMutation = useMutation({
    mutationFn: (payload: Record<string, string>) =>
      api.post('/paiements/initier', { commandeId: commande.id, methode, ...payload }),
    onSuccess: () => {
      setStatut('success');
      qc.invalidateQueries({ queryKey: ['commandes'] });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Paiement refusé';
      setErrMsg(msg);
      setStatut('error');
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (methode === 'CARTE_BANCAIRE') {
      payMutation.mutate({ numeroCarte: numeroCarte.replace(/\s/g, ''), expiration, cvv, nomTitulaire });
    } else {
      payMutation.mutate({ telephone });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-green-600" />
            <h2 className="font-semibold text-gray-900">Paiement sécurisé</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        {/* Résumé */}
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Monture</span>
            <span className="font-medium">{commande.monture?.nom}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-gray-500">Prix total</span>
            <span>{Number(commande.montantTotal).toFixed(2)} €</span>
          </div>
          {Number(commande.montantAssurance) > 0 && (
            <div className="flex justify-between text-sm mt-1 text-green-600">
              <span>Prise en charge assurance</span>
              <span>− {Number(commande.montantAssurance).toFixed(2)} €</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t border-gray-200">
            <span>À payer</span>
            <span className="text-primary-600">{montant.toFixed(2)} €</span>
          </div>
        </div>

        <div className="p-5">
          {statut === 'success' && (
            <div className="text-center py-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-900 mb-1">Paiement confirmé !</h3>
              <p className="text-gray-500 text-sm mb-4">Votre commande est en cours de traitement.</p>
              <button onClick={onSuccess} className="btn-primary">Voir mes commandes</button>
            </div>
          )}

          {statut === 'error' && (
            <div className="text-center py-6">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-900 mb-1">Paiement refusé</h3>
              <p className="text-red-500 text-sm mb-4">{errMsg}</p>
              <button onClick={() => setStatut('form')} className="btn-secondary">Réessayer</button>
            </div>
          )}

          {statut === 'form' && (
            <>
              {/* Sélection méthode */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => setMethode('CARTE_BANCAIRE')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${methode === 'CARTE_BANCAIRE' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <CreditCard className={`w-7 h-7 ${methode === 'CARTE_BANCAIRE' ? 'text-primary-600' : 'text-gray-400'}`} />
                  <span className={`text-sm font-medium ${methode === 'CARTE_BANCAIRE' ? 'text-primary-700' : 'text-gray-500'}`}>Carte bancaire</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethode('ORANGE_MONEY')}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${methode === 'ORANGE_MONEY' ? 'border-orange-400 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <Smartphone className={`w-7 h-7 ${methode === 'ORANGE_MONEY' ? 'text-orange-500' : 'text-gray-400'}`} />
                  <span className={`text-sm font-medium ${methode === 'ORANGE_MONEY' ? 'text-orange-600' : 'text-gray-500'}`}>Orange Money</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {methode === 'CARTE_BANCAIRE' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nom du titulaire</label>
                      <input
                        value={nomTitulaire}
                        onChange={e => setNomTitulaire(e.target.value.toUpperCase())}
                        className="input-field"
                        placeholder="DUPONT JEAN"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de carte</label>
                      <div className="relative">
                        <input
                          value={numeroCarte}
                          onChange={e => setNumeroCarte(formatCarte(e.target.value))}
                          className="input-field font-mono pr-10"
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          required
                        />
                        <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Expiration</label>
                        <input
                          value={expiration}
                          onChange={e => setExpiration(formatExpiration(e.target.value))}
                          className="input-field font-mono"
                          placeholder="MM/AA"
                          maxLength={5}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <input
                          value={cvv}
                          onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          className="input-field font-mono"
                          placeholder="123"
                          maxLength={4}
                          required
                          type="password"
                        />
                      </div>
                    </div>
                  </>
                )}

                {methode === 'ORANGE_MONEY' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Numéro Orange Money</label>
                    <div className="flex gap-2">
                      <span className="input-field w-16 text-center text-sm font-medium bg-orange-50 flex-shrink-0">+226</span>
                      <input
                        value={telephone}
                        onChange={e => setTelephone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="input-field flex-1 font-mono"
                        placeholder="07 XX XX XX XX"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      Vous recevrez une notification sur votre téléphone pour confirmer le paiement.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={payMutation.isPending}
                  className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-xl transition-all mt-2 ${
                    methode === 'ORANGE_MONEY'
                      ? 'bg-orange-500 hover:bg-orange-600 text-white disabled:opacity-50'
                      : 'bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50'
                  }`}
                >
                  {payMutation.isPending ? (
                    <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> Traitement en cours...</>
                  ) : (
                    <><Lock className="w-4 h-4" /> Payer {montant.toFixed(2)} €</>
                  )}
                </button>
              </form>

              <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Paiement sécurisé — Vos données sont chiffrées
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
