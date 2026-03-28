import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, FileText, Edit2, Check, X } from 'lucide-react';
import api from '@/lib/api';
import { Ordonnance } from '@/types';
import toast from 'react-hot-toast';

export default function OrdonnancePage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Ordonnance>>({});

  const { data: ordonnances = [], isLoading } = useQuery<Ordonnance[]>({
    queryKey: ['ordonnances'],
    queryFn: () => api.get('/ordonnances').then(r => r.data.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('ordonnance', file);
      return api.post('/ordonnances/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => { toast.success('Ordonnance uploadée et analysée !'); qc.invalidateQueries({ queryKey: ['ordonnances'] }); },
    onError: () => toast.error('Erreur lors de l\'upload'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Ordonnance> }) => api.put(`/ordonnances/${id}`, data),
    onSuccess: () => { toast.success('Ordonnance mise à jour'); qc.invalidateQueries({ queryKey: ['ordonnances'] }); setEditId(null); },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
  };

  const startEdit = (o: Ordonnance) => { setEditId(o.id); setEditData(o); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes ordonnances</h1>
          <p className="text-sm text-gray-500 mt-1">Scannez ou uploadez votre ordonnance optique</p>
        </div>
        <button onClick={() => fileRef.current?.click()} disabled={uploadMutation.isPending} className="btn-primary flex items-center gap-2">
          <Upload className="w-4 h-4" /> {uploadMutation.isPending ? 'Analyse en cours...' : 'Uploader'}
        </button>
        <input ref={fileRef} type="file" accept="image/*,.pdf" onChange={handleFile} className="hidden" />
      </div>

      {isLoading ? (
        <div className="grid gap-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-2xl" />)}</div>
      ) : ordonnances.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>Aucune ordonnance. Uploadez votre première ordonnance !</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {ordonnances.map(o => (
            <div key={o.id} className="card">
              {editId === o.id ? (
                <div>
                  <h3 className="font-semibold mb-3">Modifier l'ordonnance</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                    {['sphereOD', 'cylindreOD', 'sphereOG', 'cylindreOG'].map(field => (
                      <div key={field}>
                        <label className="text-xs text-gray-500 block mb-1">{field.replace(/([A-Z])/g, ' $1').toUpperCase()}</label>
                        <input type="number" step="0.25" value={(editData as Record<string, unknown>)[field] as string || ''} onChange={e => setEditData(d => ({ ...d, [field]: e.target.value ? parseFloat(e.target.value) : undefined }))} className="input-field text-sm" />
                      </div>
                    ))}
                    {['axeOD', 'axeOG'].map(field => (
                      <div key={field}>
                        <label className="text-xs text-gray-500 block mb-1">{field.toUpperCase()}</label>
                        <input type="number" value={(editData as Record<string, unknown>)[field] as string || ''} onChange={e => setEditData(d => ({ ...d, [field]: e.target.value ? parseInt(e.target.value) : undefined }))} className="input-field text-sm" />
                      </div>
                    ))}
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">ADDITION</label>
                      <input type="number" step="0.25" value={editData.addition || ''} onChange={e => setEditData(d => ({ ...d, addition: e.target.value ? parseFloat(e.target.value) : undefined }))} className="input-field text-sm" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">MÉDECIN</label>
                      <input value={editData.medecin || ''} onChange={e => setEditData(d => ({ ...d, medecin: e.target.value }))} className="input-field text-sm" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => updateMutation.mutate({ id: o.id, data: editData })} className="btn-primary flex items-center gap-1 text-sm"><Check className="w-4 h-4" /> Sauvegarder</button>
                    <button onClick={() => setEditId(null)} className="btn-secondary flex items-center gap-1 text-sm"><X className="w-4 h-4" /> Annuler</button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-4">
                  {o.imageUrl && <img src={o.imageUrl} alt="Ordonnance" className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-600" />
                        <span className="font-medium">{o.medecin || 'Ordonnance'}</span>
                        {o.verified && <span className="badge bg-green-100 text-green-700">Vérifiée</span>}
                      </div>
                      <button onClick={() => startEdit(o)} className="text-gray-400 hover:text-primary-600">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
                      {[['OD Sph', o.sphereOD], ['OD Cyl', o.cylindreOD], ['OD Axe', o.axeOD], ['OG Sph', o.sphereOG], ['OG Cyl', o.cylindreOG], ['Addition', o.addition]].map(([label, val]) => (
                        <div key={label as string} className="bg-gray-50 rounded-lg p-2 text-center">
                          <div className="text-gray-400">{label as string}</div>
                          <div className="font-medium">{val != null ? val : '—'}</div>
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-gray-400 mt-2">{new Date(o.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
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
