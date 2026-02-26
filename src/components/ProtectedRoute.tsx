import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowNoOrganization?: boolean;
};

export function ProtectedRoute({ children, allowNoOrganization = false }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect users without an organization, except when already on onboarding route
  if (!allowNoOrganization && profile && !profile.organization_id && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // Prevent onboarded users from revisiting onboarding page
  if (allowNoOrganization && profile?.organization_id) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

