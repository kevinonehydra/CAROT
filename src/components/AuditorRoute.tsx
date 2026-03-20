import { Navigate } from 'react-router-dom';

export function AuditorRoute({ children }: { children: React.ReactNode }) {
  const unlocked = sessionStorage.getItem('auditor_unlocked') === 'true';
  
  if (!unlocked) {
    return <Navigate to="/auditor/gate" replace />;
  }

  return <>{children}</>;
}
