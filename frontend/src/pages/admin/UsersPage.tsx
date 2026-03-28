import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserX, UserCheck, Search } from 'lucide-react';
import api from '@/lib/api';
import { User } from '@/types';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter],
    queryFn: () => api.get('/admin/users', { params: { role: roleFilter || undefined, limit: 100 } }).then(r => r.data.data),
  });

  const users: User[] = data?.users || [];

  const toggleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/admin/users/${id}/toggle`),
    onSuccess: () => { toast.success('Statut modifié'); qc.invalidateQueries({ queryKey: ['admin-users'] }); },
    onError: () => toast.error('Erreur'),
  });

  const filtered = users.filter(u => !search || `${u.nom} ${u.prenom} ${u.email}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-100 mb-6">Gestion des utilisateurs</h1>
      <div className="bg-gray-800 rounded-2xl p-4 mb-4 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-gray-700 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none border border-gray-600 focus:border-primary-500" placeholder="Rechercher..." />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="bg-gray-700 text-white rounded-xl px-3 py-2.5 text-sm outline-none border border-gray-600">
          <option value="">Tous les rôles</option>
          <option value="CLIENT">Clients</option>
          <option value="OPTICIEN">Opticiens</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      <div className="bg-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-gray-700">
            <tr>{['Utilisateur', 'Email', 'Rôle', 'Statut', 'Actions'].map(h => (
              <th key={h} className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider px-4 py-3">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {isLoading ? [...Array(5)].map((_, i) => (
              <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="h-4 bg-gray-700 animate-pulse rounded" /></td></tr>
            )) : filtered.map(u => (
              <tr key={u.id} className="hover:bg-gray-750">
                <td className="px-4 py-3 text-sm font-medium text-white">{u.prenom} {u.nom}</td>
                <td className="px-4 py-3 text-sm text-gray-400">{u.email}</td>
                <td className="px-4 py-3"><span className={`badge text-xs ${u.role === 'ADMIN' ? 'bg-red-900 text-red-300' : u.role === 'OPTICIEN' ? 'bg-purple-900 text-purple-300' : 'bg-blue-900 text-blue-300'}`}>{u.role}</span></td>
                <td className="px-4 py-3"><span className={`badge ${u.actif ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-400'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleMutation.mutate(u.id)} disabled={toggleMutation.isPending} className={`p-1.5 rounded-lg transition-colors ${u.actif ? 'text-red-400 hover:bg-red-900/30' : 'text-green-400 hover:bg-green-900/30'}`}>
                    {u.actif ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
