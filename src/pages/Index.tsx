import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Activity, Shield, LogOut, User, Building2 } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();

  const { data: audits = [] } = useQuery({
    queryKey: ['audits'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: org } = useQuery({
    queryKey: ['organization', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return null;
      const { data } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', profile.organization_id)
        .single();
      return data;
    },
    enabled: !!profile?.organization_id,
  });

  const { data: evidenceCount = 0 } = useQuery({
    queryKey: ['evidence-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('evidence_files')
        .select('*', { count: 'exact', head: true });
      return count ?? 0;
    },
  });

  const stats = {
    total: audits.length,
    inProgress: audits.filter((a: any) => a.status === 'in-progress').length,
    completed: audits.filter((a: any) => a.status === 'completed').length,
    evidence: evidenceCount,
  };

  const statusColors: Record<string, string> = {
    draft: 'bg-muted text-muted-foreground',
    'in-progress': 'bg-primary/10 text-primary border-primary/30',
    completed: 'bg-success/10 text-success border-success/30',
    archived: 'bg-muted text-muted-foreground',
  };

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {org?.logo_url ? (
              <img src={org.logo_url} alt={org.name} className="w-8 h-8 rounded object-contain" />
            ) : (
              <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center glow-primary">
                <Shield className="w-4 h-4 text-primary" />
              </div>
            )}
            <div>
              <h1 className="text-sm font-mono font-bold tracking-wider text-foreground">
                {org?.name || 'DC AUDIT'}
              </h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
                MPT · Uptime · TIA-942
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={() => navigate('/audit/new')} size="sm" className="gap-2 font-mono text-xs">
              <Plus className="w-3.5 h-3.5" />
              New Audit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-mono text-xs">
                  {profile?.full_name || user?.email}
                  <p className="text-[10px] text-muted-foreground font-normal">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/settings')} className="font-mono text-xs gap-2">
                  <Building2 className="w-3.5 h-3.5" /> Organization Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="font-mono text-xs gap-2 text-destructive">
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          <StatsCard label="Total Audits" value={stats.total} icon={FileText} />
          <StatsCard label="In Progress" value={stats.inProgress} icon={Activity} variant="primary" />
          <StatsCard label="Completed" value={stats.completed} icon={Shield} variant="success" />
          <StatsCard label="Evidence Files" value={stats.evidence} icon={FileText} />
        </motion.div>

        <div>
          <h2 className="text-xs font-mono font-semibold text-muted-foreground tracking-widest uppercase mb-4">
            Recent Audits
          </h2>
          <div className="space-y-3">
            {audits.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border border-dashed border-border rounded-lg p-12 text-center">
                <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground font-mono">No audits yet</p>
                <Button onClick={() => navigate('/audit/new')} variant="outline" size="sm" className="mt-4 font-mono text-xs">
                  Start Your First Audit
                </Button>
              </motion.div>
            ) : (
              audits.map((audit: any, i: number) => (
                <motion.div key={audit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <button
                    onClick={() => navigate(`/audit/${audit.id}`)}
                    className="w-full bg-card border border-border rounded-lg p-4 hover:border-primary/30 hover:glow-primary transition-all text-left group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-mono text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {audit.project_number}_{audit.dc_name}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{audit.revision}</p>
                      </div>
                      <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${statusColors[audit.status] || ''}`}>
                        {audit.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground">
                      <span>{audit.location}</span>
                      <span>{new Date(audit.created_at).toLocaleDateString()}</span>
                      <span>{audit.prepared_by}</span>
                    </div>
                  </button>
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
