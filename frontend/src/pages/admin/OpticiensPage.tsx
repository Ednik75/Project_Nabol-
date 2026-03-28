import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Building2 } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface OpticienWithUser {
  id: string;
  magasinNom: string;
  adresse: string;
  siret?: string;
  verified: boolean;
  user: { nom: string; prenom: string; email: string; telephone?: string };
}

export default function AdminOpticiens() {
  const qc = useQueryClient();
  const { data: opticiens = [], isLoading } = useQuery<OpticienWithUser[]>({
    queryKey: ['admin-opticiens'],
    queryFn: () => api.get('/admin/opticiens').then(r => r.data.data),
  });

  const verifyMutation = useMutation({
    mutationFn: (id: string) => api.put(`/admin/opticiens/${id}/verify`),
    onSuccess: () => { toast.success('Opticien vérifié'); qc.invalidateQueries({ queryKey: ['admin-opticiens'] }); },
    onError: () => toast.error('Erreur'),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-100 mb-6">Gestion des opticiens</h1>
      {isLoading ? (
        <div className="grid gap-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-700 animate-pulse rounded-2xl" />)}</div>
      ) : opticiens.length === 0 ? (
        <div className="text-center py-20 text-gray-400"><Building2 className="w-12 h-12 mx-auto mb-3 opacity-40" /><p>Aucun opticien</p></div>
      ) : (
        <div className="grid gap-3">
          {opticiens.map(o => (
            <div key={o.id} className="bg-gray-800 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 text-gray-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-white">{o.magasinNom}</span>
                  {o.verified ? <span className="badge bg-green-900 text-green-300">Vérifié</span> : <span className="badge bg-yellow-900 text-yellow-300">En attente</span>}
                </div>
                <div className="text-sm text-gray-400">{o.user.prenom} {o.user.nom} · {o.user.email}</div>
                <div className="text-xs text-gray-500">{o.adresse}{o.siret ? ` · SIRET: ${o.siret}` : ''}</div>
              </div>
              {!o.verified && (
                <button onClick={() => verifyMutation.mutate(o.id)} disabled={verifyMutation.isPending} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-xl transition-colors">
                  <BadgeCheck className="w-4 h-4" /> Vérifier
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
