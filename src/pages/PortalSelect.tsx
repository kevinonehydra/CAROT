import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Shield, Building2, LogOut, Globe2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Logo } from '@/components/Logo';

const PortalSelect = () => {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-6">
      <Helmet>
        <title>Select Your Portal — CAROT</title>
        <meta name="description" content="Choose your CAROT portal to assess data center readiness, manage remediation, or explore the capability marketplace." />
        <link rel="canonical" href="https://ahware.io/portal" />
        <meta property="og:title" content="Select Your Portal — CAROT" />
        <meta property="og:description" content="Choose your CAROT portal for data center readiness, remediation and the capability marketplace." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ahware.io/portal" />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="font-mono text-2xl font-bold text-foreground inline-flex items-center justify-center gap-3">
            <Logo variant="icon" className="h-8 w-auto" />
            CAROT — Critical Infrastructure Intelligence
          </h1>
          <p className="text-sm text-muted-foreground font-mono">
            Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}. Select your portal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Auditor Portal */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/auditor/dashboard')}
            className="bg-card border border-border rounded-lg p-8 text-left hover:border-primary/40 transition-all group"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h2 className="font-mono text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Auditor
            </h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Assess facility readiness, capture evidence, and generate standards-mapped reports.
            </p>
            <span className="inline-block mt-4 text-[10px] font-mono text-primary/60 uppercase tracking-wider">
              Enter Workspace →
            </span>
          </motion.button>

          {/* Auditee Portal */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/auditee')}
            className="bg-card border border-border rounded-lg p-8 text-left hover:border-accent/40 transition-all group"
          >
            <div className="w-12 h-12 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center mb-4">
              <Building2 className="w-6 h-6 text-accent" />
            </div>
            <h2 className="font-mono text-lg font-semibold text-foreground group-hover:text-accent transition-colors">
              Auditee
            </h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Upload requirements, submit documentation, and prepare your facility for assessment.
            </p>
            <span className="inline-block mt-4 text-[10px] font-mono text-accent/60 uppercase tracking-wider">
              Enter Portal →
            </span>
          </motion.button>

          {/* Marketplace Portal (IDCMP) */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/marketplace')}
            className="bg-card border border-border rounded-lg p-8 text-left hover:border-primary/40 transition-all group"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
              <Globe2 className="w-6 h-6 text-primary" />
            </div>
            <h2 className="font-mono text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Marketplace
            </h2>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              Plan your data center build, estimate cost &amp; readiness, and connect with ranked builders and specialist suppliers worldwide.
            </p>
            <span className="inline-block mt-4 text-[10px] font-mono text-primary/60 uppercase tracking-wider">
              Enter IDCMP →
            </span>
          </motion.button>
        </div>

        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={signOut} className="font-mono text-xs text-muted-foreground gap-2">
            <LogOut className="w-3 h-3" /> Sign Out
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default PortalSelect;
