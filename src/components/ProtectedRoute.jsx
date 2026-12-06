import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// <ProtectedRoute roles={['admin']}> ... </ProtectedRoute>
// This only improves UX. The real security check always happens on the backend.
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-8 text-ink/70">Loading your account…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
