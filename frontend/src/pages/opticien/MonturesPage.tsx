import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import api from '@/lib/api';
import { Monture } from '@/types';
import toast from 'react-hot-toast';

const defaultForm = { nom: '', marque: '', categorie: 'Adulte', couleur: 'Noir', forme: 'Rectangulaire', prix: '', stock: '', description: '' };

export default function OpticienMontures() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const { data: montures = [], isLoading } = useQuery<Monture[]>({
    queryKey: ['opticien-montures'],
    queryFn: () => api.get('/montures/opticien').then(r => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (fd: FormData) => api.post('/montures', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { toast.success('Monture créée'); qc.invalidateQueries({ queryKey: ['opticien-montures'] }); setShowForm(false); setForm(defaultForm); },
    onError: () => toast.error('Erreur lors de la création'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<typeof defaultForm> }) => api.put(`/montures/${id}`, data),
    onSuccess: () => { toast.success('Monture mise à jour'); qc.invalidateQueries({ queryKey: ['opticien-montures'] }); setEditId(null); },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/montures/${id}`),
    onSuccess: () => { toast.success('Monture supprimée'); qc.invalidateQueries({ queryKey: ['opticien-montures'] }); },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleSubmit = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (fileRef.current?.files) Array.from(fileRef.current.files).forEach(f => fd.append('images', f));
    createMutation.mutate(fd);
  };

  const categorieOptions = ['Adulte', 'Enfant', 'Sport', 'Luxe'];
  const formeOptions = ['Ronde', 'Carrée', 'Rectangulaire', 'Ovale', 'Aviateur', 'Papillon'];
  const couleurOptions = ['Noir', 'Marron', 'Or', 'Argent', 'Bleu', 'Rouge', 'Écaille', 'Gris', 'Transparent'];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mes montures</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? 'Annuler' : 'Ajouter une monture'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 border border-primary-100">
          <h2 className="font-semibold text-gray-900 mb-4">Nouvelle monture</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} className="input-field" placeholder="Classic Round" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
              <input value={form.marque} onChange={e => setForm(f => ({ ...f, marque: e.target.value }))} className="input-field" placeholder="RayBan" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
              <select value={form.categorie} onChange={e => setForm(f => ({ ...f, categorie: e.target.value }))} className="input-field">
                {categorieOptions.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Forme</label>
              <select value={form.forme} onChange={e => setForm(f => ({ ...f, forme: e.target.value }))} className="input-field">
                {formeOptions.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Couleur</label>
              <select value={form.couleur} onChange={e => setForm(f => ({ ...f, couleur: e.target.value }))} className="input-field">
                {couleurOptions.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prix (€)</label>
              <input type="number" step="0.01" value={form.prix} onChange={e => setForm(f => ({ ...f, prix: e.target.value }))} className="input-field" placeholder="189.99" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
              <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} className="input-field" placeholder="10" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
              <input ref={fileRef} type="file" multiple accept="image/*" className="input-field text-sm" />
            </div>
          </div>
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field" placeholder="Description de la monture..." />
          </div>
          <button onClick={handleSubmit} disabled={!form.nom || !form.marque || !form.prix || !form.stock || createMutation.isPending} className="btn-primary">
            {createMutation.isPending ? 'Création...' : 'Créer la monture'}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-200 animate-pulse rounded-2xl" />)}</div>
      ) : montures.length === 0 ? (
        <div className="text-center py-20 text-gray-400">Aucune monture. Ajoutez votre première monture !</div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Monture', 'Forme / Couleur', 'Prix', 'Stock', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {montures.map(m => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        {m.images[0] ? <img src={m.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-200" />}
                      </div>
                      <div>
                        <div className="font-medium text-sm text-gray-900">{m.nom}</div>
                        <div className="text-xs text-gray-400">{m.marque}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{m.forme} / {m.couleur}</td>
                  <td className="px-4 py-3 font-semibold text-sm text-gray-900">{Number(m.prix).toFixed(2)} €</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{m.stock}</td>
                  <td className="px-4 py-3"><span className={`badge ${m.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{m.actif ? 'Actif' : 'Inactif'}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => deleteMutation.mutate(m.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
