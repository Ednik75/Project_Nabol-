import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, Shield } from 'lucide-react';
import api from '@/lib/api';
import { Assurance } from '@/types';
import toast from 'react-hot-toast';

export default function AdminAssurances() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nom: '', code: '', tauxRemboursement: '', plafond: '' });

  const { data: assurances = [], isLoading } = useQuery<Assurance[]>({
    queryKey: ['assurances'],
    queryFn: () => api.get('/assurances').then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: () => api.post('/assurances', { ...form, tauxRemboursement: Number(form.tauxRemboursement), plafond: form.plafond ? Number(form.plafond) : undefined }),
    onSuccess: () => { toast.success('Assurance créée'); qc.invalidateQueries({ queryKey: ['assurances'] }); setShowForm(false); setForm({ nom: '', code: '', tauxRemboursement: '', plafond: '' }); },
    onError: () => toast.error('Erreur lors de la création'),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-100">Gestion des assurances</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Annuler' : 'Ajouter'}
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-800 rounded-2xl p-5 mb-5">
          <h2 className="font-semibold text-white mb-4">Nouvelle assurance</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Nom</label>
              <input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} className="w-full bg-gray-700 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-gray-600 focus:border-primary-500" placeholder="MGEN" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Code</label>
              <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} className="w-full bg-gray-700 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-gray-600 focus:border-primary-500" placeholder="MGEN" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Taux remboursement (%)</label>
              <input type="number" value={form.tauxRemboursement} onChange={e => setForm(f => ({ ...f, tauxRemboursement: e.target.value }))} className="w-full bg-gray-700 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-gray-600 focus:border-primary-500" placeholder="70" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Plafond (€, optionnel)</label>
              <input type="number" value={form.plafond} onChange={e => setForm(f => ({ ...f, plafond: e.target.value }))} className="w-full bg-gray-700 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-gray-600 focus:border-primary-500" placeholder="300" />
            </div>
          </div>
          <button onClick={() => createMutation.mutate()} disabled={!form.nom || !form.code || !form.tauxRemboursement || createMutation.isPending} className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
            {createMutation.isPending ? 'Création...' : 'Créer l\'assurance'}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-700 animate-pulse rounded-2xl" />)}</div>
      ) : (
        <div className="grid gap-3">
          {assurances.map(a => (
            <div key={a.id} className="bg-gray-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-green-900 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{a.nom}</span>
                  <span className="badge bg-gray-700 text-gray-300 text-xs">{a.code}</span>
                  <span className={`badge ${a.actif ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-400'}`}>{a.actif ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="text-sm text-gray-400">Taux: {a.tauxRemboursement}%{a.plafond ? ` · Plafond: ${a.plafond} €` : ''}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
