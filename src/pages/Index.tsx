import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Activity, Shield } from 'lucide-react';
import { getAudits } from '@/lib/audit-store';
import { AuditCard } from '@/components/AuditCard';
import { StatsCard } from '@/components/StatsCard';
import { useSyncExternalStore } from 'react';
import { subscribeToAudits } from '@/lib/audit-store';

const Dashboard = () => {
  const navigate = useNavigate();
  const audits = useSyncExternalStore(subscribeToAudits, getAudits);

  const stats = {
    total: audits.length,
    inProgress: audits.filter(a => a.status === 'in-progress').length,
    completed: audits.filter(a => a.status === 'completed').length,
    issues: audits.reduce((acc, a) => acc + a.checklist.filter(c => c.status === 'non-compliant').length, 0),
  };

  return (
    <div className="min-h-screen bg-background bg-grid">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center glow-primary">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-mono font-bold tracking-wider text-foreground">DC AUDIT</h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Uptime · TIA-942</p>
            </div>
          </div>
          <Button onClick={() => navigate('/audit/new')} size="sm" className="gap-2 font-mono text-xs">
            <Plus className="w-3.5 h-3.5" />
            New Audit
          </Button>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          <StatsCard label="Total Audits" value={stats.total} icon={FileText} />
          <StatsCard label="In Progress" value={stats.inProgress} icon={Activity} variant="primary" />
          <StatsCard label="Completed" value={stats.completed} icon={Shield} variant="success" />
          <StatsCard label="Issues Found" value={stats.issues} icon={Shield} variant="destructive" />
        </motion.div>

        {/* Audits List */}
        <div>
          <h2 className="text-xs font-mono font-semibold text-muted-foreground tracking-widest uppercase mb-4">
            Recent Audits
          </h2>
          <div className="space-y-3">
            {audits.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border border-dashed border-border rounded-lg p-12 text-center"
              >
                <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground font-mono">No audits yet</p>
                <Button onClick={() => navigate('/audit/new')} variant="outline" size="sm" className="mt-4 font-mono text-xs">
                  Start Your First Audit
                </Button>
              </motion.div>
            ) : (
              audits.map((audit, i) => (
                <motion.div
                  key={audit.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <AuditCard audit={audit} onClick={() => navigate(`/audit/${audit.id}`)} />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
