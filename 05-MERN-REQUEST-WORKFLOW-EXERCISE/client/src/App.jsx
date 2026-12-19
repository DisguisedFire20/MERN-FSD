import { Navigate, Route, Routes, useLocation } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute, PublicOnlyRoute, RoleRoute } from './components/RouteGuards';
import { useAuth } from './context/AuthContext';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { NewRequestPage } from './pages/NewRequestPage';
import { NotAllowedPage, NotFoundPage } from './pages/NotFoundPage';
import { RequestDetailPage } from './pages/RequestDetailPage';
import { RequestsPage } from './pages/RequestsPage';
import { Loading } from './components/Message';

function HomeRedirect() {
  const { user, loading } = useAuth(); const location = useLocation();
  if (loading) return <Loading label="Restoring your session…" />;
  return <Navigate to={user ? '/dashboard' : '/login'} replace state={location.state} />;
}

export default function App() {
  return <Routes><Route element={<AppLayout />}>
    <Route index element={<HomeRedirect />} />
    <Route element={<PublicOnlyRoute />}><Route path="login" element={<LoginPage />} /><Route path="register" element={<RegisterPage />} /></Route>
    <Route element={<ProtectedRoute />}>
      <Route path="dashboard" element={<DashboardPage />} /><Route path="requests" element={<RequestsPage />} />
      <Route element={<RoleRoute role="USER" />}><Route path="requests/new" element={<NewRequestPage />} /></Route>
      <Route path="requests/:id" element={<RequestDetailPage />} />
    </Route>
    <Route path="not-allowed" element={<NotAllowedPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes>;
}
