import { useQuery } from '@tanstack/react-query';
import { Package, Search, CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Commande, StatutCommande } from '@/types';
import PaymentModal from '@/components/PaymentModal';

const statutColors: Record<StatutCommande, string> = {
  EN_ATTENTE: 'bg-yellow-100 text-yellow-700',
  VALIDEE: 'bg-blue-100 text-blue-700',
  EN_PREPARATION: 'bg-purple-100 text-purple-700',
  EXPEDIEE: 'bg-indigo-100 text-indigo-700',
  LIVREE: 'bg-green-100 text-green-700',
  REJETEE: 'bg-red-100 text-red-700',
  ANNULEE: 'bg-gray-100 text-gray-700',
};

const statutLabels: Record<StatutCommande, string> = {
  EN_ATTENTE: 'En attente',
  VALIDEE: 'Validée',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  REJETEE: 'Rejetée',
  ANNULEE: 'Annulée',
};

interface Paiement {
  statut: 'EN_ATTENTE' | 'PAYE' | 'ECHEC' | 'REMBOURSE';
  methode: 'CARTE_BANCAIRE' | 'ORANGE_MONEY';
  derniers4Chiffres?: string;
  telephone?: string;
}

const paiementBadge = (p?: Paiement) => {
  if (!p) return <span className="badge bg-gray-100 text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Non payé</span>;
  if (p.statut === 'PAYE') return <span className="badge bg-green-100 text-green-700 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Payé {p.methode === 'CARTE_BANCAIRE' ? `••••${p.derniers4Chiffres}` : 'Orange Money'}</span>;
  if (p.statut === 'ECHEC') return <span className="badge bg-red-100 text-red-700 flex items-center gap-1"><XCircle className="w-3 h-3" /> Paiement échoué</span>;
  return <span className="badge bg-yellow-100 text-yellow-700 flex items-center gap-1"><Clock className="w-3 h-3" /> En attente</span>;
};

export default function CommandesPage() {
  const navigate = useNavigate();
  const [trackingInput, setTrackingInput] = useState('');
  const [payCommande, setPayCommande] = useState<Commande | null>(null);

  const { data: commandes = [], isLoading, refetch } = useQuery<(Commande & { paiement?: Paiement })[]>({
    queryKey: ['commandes'],
    queryFn: () => api.get('/commandes/client').then(r => r.data.data),
  });

  const filtered = commandes.filter(c =>
    !trackingInput || c.trackingCode?.toLowerCase().includes(trackingInput.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Mes commandes</h1>
      <p className="text-gray-500 text-sm mb-6">{commandes.length} commande{commandes.length !== 1 ? 's' : ''}</p>

      <div className="card mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={trackingInput}
            onChange={e => setTrackingInput(e.target.value)}
            className="input-field pl-9"
            placeholder="Rechercher par numéro de suivi..."
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-200 animate-pulse rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>Aucune commande pour l'instant</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(c => {
            const nonPayee = !c.paiement || c.paiement.statut !== 'PAYE';
            return (
              <div key={c.id} className={`card hover:shadow-md transition-shadow ${nonPayee ? 'border-orange-100' : ''}`}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {c.monture?.images?.[0] && (
                    <img src={c.monture.images[0]} alt={c.monture.nom} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{c.monture?.nom || 'Monture'}</h3>
                      <span className={`badge flex-shrink-0 ${statutColors[c.statut]}`}>{statutLabels[c.statut]}</span>
                    </div>
                    <div className="text-sm text-gray-500 mb-2">{c.opticien?.magasinNom}</div>
                    <div className="flex flex-wrap gap-3 text-sm mb-2">
                      <span className="text-gray-600">Total: <strong>{Number(c.montantTotal).toFixed(2)} €</strong></span>
                      {Number(c.montantAssurance) > 0 && (
                        <span className="text-green-600">Assurance: −{Number(c.montantAssurance).toFixed(2)} €</span>
                      )}
                      <span className="text-primary-700 font-medium">À payer: {Number(c.montantClient).toFixed(2)} €</span>
                    </div>
                    <div>{paiementBadge(c.paiement)}</div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {c.trackingCode && (
                      <div className="font-mono text-xs bg-gray-100 px-2 py-1 rounded-lg">{c.trackingCode}</div>
                    )}
                    <div className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</div>
                    {nonPayee && c.statut !== 'REJETEE' && c.statut !== 'ANNULEE' && (
                      <button
                        onClick={() => setPayCommande(c)}
                        className="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white text-xs px-3 py-1.5 rounded-xl transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Payer maintenant
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {payCommande && (
        <PaymentModal
          commande={payCommande}
          onClose={() => setPayCommande(null)}
          onSuccess={() => {
            setPayCommande(null);
            refetch();
            navigate('/commandes');
          }}
        />
      )}
    </div>
  );
}
