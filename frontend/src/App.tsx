import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ReactNode } from 'react';

// Auth pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';

// Client pages
import ClientLayout from '@/layouts/ClientLayout';
import CatalogPage from '@/pages/client/CatalogPage';
import MontureDetailPage from '@/pages/client/MontureDetailPage';
import VirtualTryOnPage from '@/pages/client/VirtualTryOnPage';
import OrdonnancePage from '@/pages/client/OrdonnancePage';
import CommandesPage from '@/pages/client/CommandesPage';
import ProfilePage from '@/pages/client/ProfilePage';

// Opticien pages
import OpticienLayout from '@/layouts/OpticienLayout';
import OpticienDashboard from '@/pages/opticien/DashboardPage';
import OpticienMontures from '@/pages/opticien/MonturesPage';
import OpticienCommandes from '@/pages/opticien/CommandesPage';

// Admin pages
import AdminLayout from '@/layouts/AdminLayout';
import AdminDashboard from '@/pages/admin/DashboardPage';
import AdminUsers from '@/pages/admin/UsersPage';
import AdminOpticiens from '@/pages/admin/OpticiensPage';
import AdminAssurances from '@/pages/admin/AssurancesPage';

import LandingPage from '@/pages/LandingPage';

const ProtectedRoute = ({ children, roles }: { children: ReactNode; roles?: string[] }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'OPTICIEN' ? '/opticien' : '/catalogue'} replace /> : <LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/catalogue" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<CatalogPage />} />
      </Route>
      <Route path="/montures/:id" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<MontureDetailPage />} />
      </Route>
      <Route path="/essai-virtuel/:id" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<VirtualTryOnPage />} />
      </Route>
      <Route path="/ordonnances" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<OrdonnancePage />} />
      </Route>
      <Route path="/commandes" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<CommandesPage />} />
      </Route>
      <Route path="/profil" element={<ProtectedRoute roles={['CLIENT']}><ClientLayout /></ProtectedRoute>}>
        <Route index element={<ProfilePage />} />
      </Route>

      <Route path="/opticien" element={<ProtectedRoute roles={['OPTICIEN']}><OpticienLayout /></ProtectedRoute>}>
        <Route index element={<OpticienDashboard />} />
        <Route path="montures" element={<OpticienMontures />} />
        <Route path="commandes" element={<OpticienCommandes />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="utilisateurs" element={<AdminUsers />} />
        <Route path="opticiens" element={<AdminOpticiens />} />
        <Route path="assurances" element={<AdminAssurances />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
