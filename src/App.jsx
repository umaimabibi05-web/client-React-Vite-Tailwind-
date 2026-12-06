import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Toasts from './components/Toasts';
import AdminDashboard from './pages/AdminDashboard';
import AdminProviders from './pages/AdminProviders';
import BookingDetail from './pages/BookingDetail';
import BookProvider from './pages/BookProvider';
import Bookings from './pages/Bookings';
import Dashboard from './pages/Dashboard';
import Receipt from './pages/Receipt';
import Wallet from './pages/Wallet';
import ProviderApplication from './pages/ProviderApplication';
import Providers from './pages/Providers';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import { useAuth } from './context/AuthContext';

// The front page: public landing page for guests, the dashboard for logged-in users
function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Dashboard /> : <Landing />;
}

// Logged-in users should not see the login/register pages again
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/providers" element={<ProtectedRoute><Providers /></ProtectedRoute>} />
      <Route path="/provider/verification" element={<ProtectedRoute roles={['provider']}><ProviderApplication /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/providers" element={<ProtectedRoute roles={['admin']}><AdminProviders /></ProtectedRoute>} />
      <Route path="/book/:providerId" element={<ProtectedRoute roles={['customer']}><BookProvider /></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
      <Route path="/bookings/:id" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
      <Route path="/bookings/:id/receipt" element={<ProtectedRoute><Receipt /></ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute roles={['customer']}><Wallet /></ProtectedRoute>} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Toasts />
    </>
  );
}
