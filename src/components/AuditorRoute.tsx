import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

// Access to the auditor workspace is enforced server-side: every route is
// wrapped in ProtectedRoute (requires an authenticated session) and all audit
// data is protected by organization-scoped RLS policies in the database. This
// component only ensures the user is authenticated and onboarded into an
// organization before rendering — it is NOT a client-side security boundary and
// never trusts a client-set flag.
export function AuditorRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Users must have completed onboarding (linked to an organization) before
  // entering the auditor workspace. The organization link itself is validated
  // server-side and drives RLS access to audit data.
  if (!profile?.organization_id) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
