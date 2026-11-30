import { Navigate } from 'react-router';
import { useEffect, useState } from 'react';
import { getDashboardPath } from '../../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: string | string[];
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    setUserRole(role);
    setIsAuthenticated(!!role);
  }, []);

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    if (requireRole === 'admin' || (Array.isArray(requireRole) && requireRole.includes('admin'))) {
      return <Navigate to="/admin-login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // Check role if required
  if (requireRole) {
    const isAllowed = Array.isArray(requireRole)
      ? requireRole.includes(userRole as string)
      : userRole === requireRole;

    if (!isAllowed) {
      // Redirect to appropriate dashboard
      return <Navigate to={getDashboardPath(userRole)} replace />;
    }
  }

  return <>{children}</>;
}
