import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader-full"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/" replace />;
  if (role && user.role?.toLowerCase() !== role.toLowerCase()) return <Navigate to="/" replace />;
  return children;
}
