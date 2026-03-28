import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, ShoppingCart, ArrowLeft, Store, Package } from 'lucide-react';
import api from '@/lib/api';
import { Monture, Ordonnance, Assurance } from '@/types';
import toast from 'react-hot-toast';

export default function MontureDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [selectedImage, setSelectedImage] = useState(0);
  const [ordonnanceId, setOrdonnanceId] = useState('');
  const [assuranceId, setAssuranceId] = useState('');
  const [notes, setNotes] = useState('');
  const [showOrder, setShowOrder] = useState(false);

  const { data: monture, isLoading } = useQuery<Monture>({
    queryKey: ['monture', id],
    queryFn: () => api.get(`/montures/${id}`).then(r => r.data.data),
  });

  const { data: ordonnances = [] } = useQuery<Ordonnance[]>({
    queryKey: ['ordonnances'],
    queryFn: () => api.get('/ordonnances').then(r => r.data.data),
  });

  const { data: assurances = [] } = useQuery<Assurance[]>({
    queryKey: ['assurances'],
    queryFn: () => api.get('/assurances').then(r => r.data.data),
  });

  const orderMutation = useMutation({
    mutationFn: () => api.post('/commandes', { montureId: id, ordonnanceId: ordonnanceId || undefined, assuranceId: assuranceId || undefined, notes }),
    onSuccess: () => {
      toast.success('Commande passée avec succès !');
      qc.invalidateQueries({ queryKey: ['commandes'] });
      navigate('/commandes');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Erreur lors de la commande';
      toast.error(msg);
    },
  });

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" /></div>;
  if (!monture) return <div className="text-center py-20 text-gray-400">Monture introuvable</div>;

  const montantAssurance = assuranceId
    ? (Number(monture.prix) * (assurances.find(a => a.id === assuranceId)?.tauxRemboursement || 0)) / 100
    : 0;

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Retour au catalogue
      </button>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="bg-gray-100 rounded-2xl overflow-hidden aspect-square mb-4">
            {monture.images.length > 0 ? (
              <img src={monture.images[selectedImage]} alt={monture.nom} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <Package className="w-24 h-24" />
              </div>
            )}
          </div>
          {monture.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {monture.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 ${i === selectedImage ? 'border-primary-500' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="text-sm text-gray-400 font-medium mb-1">{monture.marque}</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{monture.nom}</h1>
          <div className="flex gap-2 mb-4">
            <span className="badge bg-gray-100 text-gray-600">{monture.forme}</span>
            <span className="badge bg-gray-100 text-gray-600">{monture.couleur}</span>
            <span className="badge bg-gray-100 text-gray-600">{monture.categorie}</span>
          </div>
          <div className="text-3xl font-bold text-primary-600 mb-4">{Number(monture.prix).toFixed(2)} €</div>
          {monture.description && <p className="text-gray-600 text-sm leading-relaxed mb-4">{monture.description}</p>}
          {monture.opticien && (
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-6 p-3 bg-gray-50 rounded-xl">
              <Store className="w-4 h-4" />
              <span>{monture.opticien.magasinNom} — {monture.opticien.adresse}</span>
            </div>
          )}

          <div className="flex gap-3 mb-6">
            <button onClick={() => navigate(`/essai-virtuel/${id}`)} className="btn-secondary flex items-center gap-2 flex-1">
              <Camera className="w-4 h-4" /> Essai virtuel
            </button>
            <button onClick={() => setShowOrder(!showOrder)} disabled={monture.stock === 0} className="btn-primary flex items-center gap-2 flex-1">
              <ShoppingCart className="w-4 h-4" /> Commander
            </button>
          </div>

          {showOrder && (
            <div className="card border border-primary-100 bg-primary-50">
              <h3 className="font-semibold text-gray-900 mb-4">Finaliser la commande</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ordonnance (optionnel)</label>
                  <select value={ordonnanceId} onChange={e => setOrdonnanceId(e.target.value)} className="input-field">
                    <option value="">Sans ordonnance</option>
                    {ordonnances.map(o => (
                      <option key={o.id} value={o.id}>
                        {o.medecin ? `Dr. ${o.medecin}` : 'Ordonnance'} — {new Date(o.createdAt).toLocaleDateString('fr-FR')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assurance (optionnel)</label>
                  <select value={assuranceId} onChange={e => setAssuranceId(e.target.value)} className="input-field">
                    <option value="">Sans assurance</option>
                    {assurances.map(a => (
                      <option key={a.id} value={a.id}>{a.nom} — {a.tauxRemboursement}% remboursé</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <input value={notes} onChange={e => setNotes(e.target.value)} className="input-field" placeholder="Instructions particulières..." />
                </div>
                <div className="bg-white rounded-xl p-3 text-sm">
                  <div className="flex justify-between text-gray-600 mb-1"><span>Prix monture</span><span>{Number(monture.prix).toFixed(2)} €</span></div>
                  {montantAssurance > 0 && <div className="flex justify-between text-green-600 mb-1"><span>Remboursement assurance</span><span>— {montantAssurance.toFixed(2)} €</span></div>}
                  <div className="flex justify-between font-bold text-gray-900 border-t pt-2 mt-2"><span>À payer</span><span>{(Number(monture.prix) - montantAssurance).toFixed(2)} €</span></div>
                </div>
                <button onClick={() => orderMutation.mutate()} disabled={orderMutation.isPending} className="btn-primary w-full">
                  {orderMutation.isPending ? 'Envoi...' : 'Confirmer la commande'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
