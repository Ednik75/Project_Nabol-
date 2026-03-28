import { useState, FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { User, Shield, Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Assurance } from '@/types';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState({ nom: user?.nom || '', prenom: user?.prenom || '', telephone: user?.telephone || '', adresse: user?.adresse || '' });
  const [showAddAssurance, setShowAddAssurance] = useState(false);
  const [assuranceForm, setAssuranceForm] = useState({ assuranceId: '', numerPolice: '', dateDebut: '', dateFin: '' });

  const { data: assurances = [] } = useQuery<Assurance[]>({
    queryKey: ['assurances'],
    queryFn: () => api.get('/assurances').then(r => r.data.data),
  });

  const profileMutation = useMutation({
    mutationFn: (data: typeof form) => api.put('/auth/profile', data),
    onSuccess: (res) => { updateUser(res.data.data); toast.success('Profil mis à jour'); },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const assuranceMutation = useMutation({
    mutationFn: (data: typeof assuranceForm) => api.post('/assurances/client', { ...data }),
    onSuccess: () => { toast.success('Assurance ajoutée'); qc.invalidateQueries({ queryKey: ['me'] }); setShowAddAssurance(false); },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Erreur';
      toast.error(msg);
    },
  });

  const handleProfile = (e: FormEvent) => { e.preventDefault(); profileMutation.mutate(form); };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mon profil</h1>

      {/* Profile form */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <User className="w-5 h-5 text-primary-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Informations personnelles</h2>
        </div>
        <form onSubmit={handleProfile} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
              <input value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} className="input-field" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={user?.email} disabled className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input value={form.telephone} onChange={e => setForm(f => ({ ...f, telephone: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
            <input value={form.adresse} onChange={e => setForm(f => ({ ...f, adresse: e.target.value }))} className="input-field" />
          </div>
          <button type="submit" disabled={profileMutation.isPending} className="btn-primary">
            {profileMutation.isPending ? 'Sauvegarde...' : 'Enregistrer'}
          </button>
        </form>
      </div>

      {/* Insurance */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Mes assurances</h2>
          </div>
          <button onClick={() => setShowAddAssurance(!showAddAssurance)} className="btn-secondary flex items-center gap-1 text-sm">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>

        {showAddAssurance && (
          <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
            <select value={assuranceForm.assuranceId} onChange={e => setAssuranceForm(f => ({ ...f, assuranceId: e.target.value }))} className="input-field">
              <option value="">Choisir une assurance</option>
              {assurances.map(a => <option key={a.id} value={a.id}>{a.nom} — {a.tauxRemboursement}%</option>)}
            </select>
            <input placeholder="Numéro de police" value={assuranceForm.numerPolice} onChange={e => setAssuranceForm(f => ({ ...f, numerPolice: e.target.value }))} className="input-field" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Date début</label>
                <input type="date" value={assuranceForm.dateDebut} onChange={e => setAssuranceForm(f => ({ ...f, dateDebut: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Date fin (optionnel)</label>
                <input type="date" value={assuranceForm.dateFin} onChange={e => setAssuranceForm(f => ({ ...f, dateFin: e.target.value }))} className="input-field" />
              </div>
            </div>
            <button onClick={() => assuranceMutation.mutate(assuranceForm)} disabled={!assuranceForm.assuranceId || !assuranceForm.numerPolice || !assuranceForm.dateDebut} className="btn-primary text-sm">
              Enregistrer
            </button>
          </div>
        )}

        {user?.assurances?.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Aucune assurance enregistrée</p>}
        <div className="space-y-2">
          {user?.assurances?.map((ca) => (
            <div key={ca.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <div className="font-medium text-sm">{ca.assurance.nom}</div>
                <div className="text-xs text-gray-400">Police: {ca.numerPolice} — {ca.assurance.tauxRemboursement}% remboursé</div>
              </div>
              <span className={`badge ${ca.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{ca.actif ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
