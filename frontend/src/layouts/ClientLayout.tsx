import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Eye, ShoppingBag, FileText, User, LogOut, Bell, Home } from 'lucide-react';
import api from '@/lib/api';
import { Notification } from '@/types';

export default function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: notifs } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then(r => r.data.data as Notification[]),
    refetchInterval: 30000,
  });

  const unread = notifs?.filter(n => !n.lu).length || 0;

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/catalogue', icon: Home, label: 'Catalogue' },
    { to: '/ordonnances', icon: FileText, label: 'Ordonnances' },
    { to: '/commandes', icon: ShoppingBag, label: 'Commandes' },
    { to: '/profil', icon: User, label: 'Profil' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Eye className="w-7 h-7 text-primary-600" />
              <span className="font-bold text-xl text-gray-900">OptiView</span>
            </div>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`
                }>
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell className="w-5 h-5 text-gray-500 cursor-pointer" />
                {unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>}
              </div>
              <span className="text-sm text-gray-700 hidden sm:block">{user?.prenom}</span>
              <button onClick={handleLogout} className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex justify-around py-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 text-xs ${isActive ? 'text-primary-600' : 'text-gray-500'}`
            }>
              <Icon className="w-5 h-5" />{label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
