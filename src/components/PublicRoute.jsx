import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function PublicRoute({ children }) {
  const { token, user } = useAuthStore();

  if (token && user) {
    return <Navigate to={user.role === 'admin' ? '/admin/products' : '/'} replace />;
  }

  return children;
}
