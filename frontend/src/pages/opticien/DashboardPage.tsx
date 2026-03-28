import { useQuery } from '@tanstack/react-query';
import { Package, ShoppingBag, TrendingUp, Clock } from 'lucide-react';
import api from '@/lib/api';
import { Commande, Monture, StatutCommande } from '@/types';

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
  EN_ATTENTE: 'En attente', VALIDEE: 'Validée', EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', REJETEE: 'Rejetée', ANNULEE: 'Annulée',
};

export default function OpticienDashboard() {
  const { data: commandes = [] } = useQuery<Commande[]>({
    queryKey: ['opticien-commandes'],
    queryFn: () => api.get('/commandes/opticien').then(r => r.data.data),
  });
  const { data: montures = [] } = useQuery<Monture[]>({
    queryKey: ['opticien-montures'],
    queryFn: () => api.get('/montures/opticien').then(r => r.data.data),
  });

  const pending = commandes.filter(c => c.statut === 'EN_ATTENTE').length;
  const revenue = commandes.filter(c => c.statut === 'LIVREE').reduce((s, c) => s + Number(c.montantClient), 0);

  const stats = [
    { icon: ShoppingBag, label: 'Total commandes', value: commandes.length, color: 'text-blue-600 bg-blue-100' },
    { icon: Clock, label: 'En attente', value: pending, color: 'text-yellow-600 bg-yellow-100' },
    { icon: Package, label: 'Montures actives', value: montures.filter(m => m.actif).length, color: 'text-purple-600 bg-purple-100' },
    { icon: TrendingUp, label: 'CA (livré)', value: `${revenue.toFixed(0)} €`, color: 'text-green-600 bg-green-100' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tableau de bord</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Dernières commandes</h2>
        {commandes.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">Aucune commande</p>
        ) : (
          <div className="space-y-3">
            {commandes.slice(0, 5).map(c => (
              <div key={c.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{c.client?.prenom} {c.client?.nom}</div>
                  <div className="text-xs text-gray-400">{c.monture?.nom} — {Number(c.montantClient).toFixed(2)} €</div>
                </div>
                <span className={`badge flex-shrink-0 ${statutColors[c.statut]}`}>{statutLabels[c.statut]}</span>
                <div className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
