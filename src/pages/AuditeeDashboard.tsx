import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Building2, LogOut, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';

const AuditeeDashboard = () => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-accent" />
            </div>
            <div>
              <h1 className="text-xs font-mono font-semibold tracking-wider text-foreground">
                TIVA · Auditee Portal
              </h1>
              <p className="text-[9px] font-mono text-muted-foreground">
                {profile?.full_name || 'Welcome'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/portal')} className="font-mono text-[11px] gap-1.5 h-8">
              <ArrowLeft className="w-3 h-3" /> Portals
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut} className="font-mono text-[11px] text-destructive gap-1.5 h-8">
              <LogOut className="w-3 h-3" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Empty State */}
      <main className="container py-20">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center text-center space-y-4"
        >
          <div className="w-20 h-20 rounded-2xl bg-accent/5 border border-border/50 flex items-center justify-center">
            <Building2 className="w-10 h-10 text-muted-foreground/30" />
          </div>
          <h2 className="font-mono text-lg font-semibold text-foreground">Auditee Portal</h2>
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            This is your dedicated space to manage audit requirements, upload documentation, and collaborate with your auditing team.
          </p>
          <p className="text-xs text-muted-foreground/60 font-mono">
            Features coming soon.
          </p>
        </motion.div>
      </main>

      <footer className="border-t border-border py-4">
        <p className="text-center text-[10px] font-mono text-muted-foreground/60 tracking-wider">
          Engineered by{' '}
          <a
            href="https://www.linkedin.com/in/kevin-c-667ab8176/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/70 hover:text-primary transition-colors"
          >
            Kevin Chabangu
          </a>
        </p>
      </footer>
    </div>
  );
};

export default AuditeeDashboard;
