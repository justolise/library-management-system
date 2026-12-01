import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const activeToken = token || localStorage.getItem('token');

  if (!activeToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
