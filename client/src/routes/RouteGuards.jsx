import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function FullScreenLoader() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="flex items-center gap-3 text-on-surface-variant">
        <span
          className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin"
          aria-hidden="true"
        />
        <span className="font-body text-body-md">Verifying session...</span>
      </div>
    </div>
  );
}

/**
 * Requires an authenticated user to access the wrapped route.
 */
export function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <FullScreenLoader />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  return children;
}

/**
 * Requires an authenticated admin user to access the wrapped route.
 */
export function AdminRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <FullScreenLoader />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
