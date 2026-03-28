import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, ChevronDown } from 'lucide-react';
import api from '@/lib/api';
import { Commande, StatutCommande } from '@/types';
import toast from 'react-hot-toast';

const STATUTS: StatutCommande[] = ['EN_ATTENTE', 'VALIDEE', 'EN_PREPARATION', 'EXPEDIEE', 'LIVREE', 'REJETEE', 'ANNULEE'];
const statutLabels: Record<StatutCommande, string> = {
  EN_ATTENTE: 'En attente', VALIDEE: 'Validée', EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', REJETEE: 'Rejetée', ANNULEE: 'Annulée',
};
const statutColors: Record<StatutCommande, string> = {
  EN_ATTENTE: 'bg-yellow-100 text-yellow-700', VALIDEE: 'bg-blue-100 text-blue-700',
  EN_PREPARATION: 'bg-purple-100 text-purple-700', EXPEDIEE: 'bg-indigo-100 text-indigo-700',
  LIVREE: 'bg-green-100 text-green-700', REJETEE: 'bg-red-100 text-red-700', ANNULEE: 'bg-gray-100 text-gray-700',
};

export default function OpticienCommandes() {
  const qc = useQueryClient();
  const [filterStatut, setFilterStatut] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: commandes = [], isLoading } = useQuery<Commande[]>({
    queryKey: ['opticien-commandes'],
    queryFn: () => api.get('/commandes/opticien').then(r => r.data.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, statut, notes }: { id: string; statut: StatutCommande; notes?: string }) => api.put(`/commandes/${id}/statut`, { statut, notes }),
    onSuccess: () => { toast.success('Statut mis à jour'); qc.invalidateQueries({ queryKey: ['opticien-commandes'] }); },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const filtered = commandes.filter(c => !filterStatut || c.statut === filterStatut);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Commandes</h1>
        <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="input-field w-auto">
          <option value="">Tous les statuts</option>
          {STATUTS.map(s => <option key={s} value={s}>{statutLabels[s]}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 animate-pulse rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400"><FileText className="w-12 h-12 mx-auto mb-3 opacity-40" /><p>Aucune commande</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(c => (
            <div key={c.id} className="card">
              <div className="flex items-center gap-4 cursor-pointer" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{c.client?.prenom} {c.client?.nom}</span>
                    <span className={`badge ${statutColors[c.statut]}`}>{statutLabels[c.statut]}</span>
                  </div>
                  <div className="text-sm text-gray-500">{c.monture?.nom} — {Number(c.montantClient).toFixed(2)} €</div>
                  <div className="text-xs text-gray-400 mt-1">{c.trackingCode} · {new Date(c.createdAt).toLocaleDateString('fr-FR')}</div>
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === c.id ? 'rotate-180' : ''}`} />
              </div>

              {expandedId === c.id && (
                <div className="border-t border-gray-100 mt-3 pt-3">
                  {c.ordonnance && (
                    <div className="bg-blue-50 rounded-xl p-3 mb-3">
                      <div className="text-sm font-medium text-blue-800 mb-2">Ordonnance</div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {[['OD Sph', c.ordonnance.sphereOD], ['OD Cyl', c.ordonnance.cylindreOD], ['OD Axe', c.ordonnance.axeOD], ['OG Sph', c.ordonnance.sphereOG], ['OG Cyl', c.ordonnance.cylindreOG], ['Addition', c.ordonnance.addition]].map(([label, val]) => (
                          <div key={label as string} className="bg-white rounded-lg p-2 text-center">
                            <div className="text-gray-400">{label as string}</div>
                            <div className="font-medium">{val ?? '—'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {STATUTS.filter(s => s !== c.statut && s !== 'ANNULEE').map(s => (
                      <button key={s} onClick={() => updateMutation.mutate({ id: c.id, statut: s })} disabled={updateMutation.isPending} className={`badge cursor-pointer hover:opacity-80 transition-opacity ${statutColors[s]}`}>
                        → {statutLabels[s]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
