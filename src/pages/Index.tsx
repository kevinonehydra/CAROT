import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Activity, Shield, LogOut, User, Building2, ArrowRight, Trash2, Mail, Loader2 } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { useOnboardingTour } from '@/hooks/use-onboarding-tour';
import { useToast } from '@/hooks/use-toast';
import '@/styles/tour.css';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const queryClient = useQueryClient();
  const { toast } = useToast();
  useOnboardingTour();

  const [deleteAudit, setDeleteAudit] = useState<any>(null);
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteStep, setDeleteStep] = useState<'confirm' | 'emailing' | 'done'>('confirm');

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            {org?.logo_url && (
              <img src={org.logo_url} alt={org.name} className="w-7 h-7 rounded object-contain" />
            )}
            <div>
              <p className="text-xs font-mono font-semibold tracking-wider text-foreground">
                {org?.name || 'TIVA'}
              </p>
              <p className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase">
                MPT · Uptime · TIA-942
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button id="tour-new-audit" onClick={() => navigate('/audit/new')} size="sm" className="gap-1.5 font-mono text-[11px] h-8 px-3">
              <Plus className="w-3 h-3" />
              New Audit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button id="tour-user-menu" variant="ghost" size="icon" className="h-8 w-8" aria-label="Open user menu">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                    <User className="w-3 h-3 text-primary" />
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

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/30">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />

        <div className="container relative flex flex-col items-center py-12 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-border bg-card/50 backdrop-blur-sm mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">
              {stats.inProgress > 0 ? `${stats.inProgress} audit${stats.inProgress > 1 ? 's' : ''} in progress` : 'System Ready'}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-center space-y-3"
          >
            <h1 className="text-3xl md:text-4xl font-mono font-bold text-foreground leading-tight tracking-tight">
              Data Center <span className="text-gradient-primary">Audit Platform</span>
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-lg mx-auto">
              Comprehensive facility assessments against Uptime Institute Tier Standards, 
              TIA-942, and industry best practices.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/audit/new')} size="sm" className="gap-2 font-mono text-xs h-9">
                <Plus className="w-3.5 h-3.5" />
                Start Audit
              </Button>
              {audits.length > 0 && (
                <Button onClick={() => document.getElementById('audits-section')?.scrollIntoView({ behavior: 'smooth' })} variant="ghost" size="sm" className="gap-2 font-mono text-xs h-9 text-muted-foreground">
                  View Audits
                  <ArrowRight className="w-3 h-3" />
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <main className="container py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          id="tour-stats"
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          <StatsCard label="Total Audits" value={stats.total} icon={FileText} />
          <StatsCard label="In Progress" value={stats.inProgress} icon={Activity} variant="primary" />
          <StatsCard label="Completed" value={stats.completed} icon={Shield} variant="success" />
          <StatsCard label="Evidence Files" value={stats.evidence} icon={FileText} />
        </motion.div>

        {/* Audits List */}
        <div id="tour-audits-list">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-mono font-semibold text-muted-foreground tracking-[0.2em] uppercase">
              Recent Audits
            </h2>
            {audits.length > 0 && (
              <span className="text-[10px] font-mono text-muted-foreground">{audits.length} total</span>
            )}
          </div>
          <div className="space-y-2">
            {audits.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border border-dashed border-border/50 rounded-lg p-12 text-center">
                <Shield className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-xs text-muted-foreground font-mono mb-3">No audits yet</p>
                <Button onClick={() => navigate('/audit/new')} variant="outline" size="sm" className="font-mono text-[11px]">
                  Start Your First Audit
                </Button>
              </motion.div>
            ) : (
              audits.map((audit: any, i: number) => (
                <motion.div key={audit.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.04 }}>
                  <div className="w-full bg-card/50 border border-border/50 rounded-lg p-4 hover:bg-card hover:border-primary/20 transition-all duration-200 text-left group flex items-start gap-3">
                    <button
                      onClick={() => navigate(`/audit/${audit.id}`)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-mono text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                            {audit.project_number}_{audit.dc_name}
                          </h3>
                          <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">{audit.revision}</p>
                        </div>
                        <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-wider border ${statusColors[audit.status] || ''}`}>
                          {audit.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground/70">
                        <span>{audit.location}</span>
                        <span className="w-px h-3 bg-border" />
                        <span>{new Date(audit.created_at).toLocaleDateString()}</span>
                        <span className="w-px h-3 bg-border" />
                        <span>{audit.prepared_by}</span>
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete audit ${audit.project_number}_${audit.dc_name}`}
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteAudit(audit);
                        setDeleteEmail(user?.email || '');
                        setDeleteStep('confirm');
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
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

      {/* Delete Audit Dialog */}
      <Dialog open={!!deleteAudit} onOpenChange={(open) => { if (!open && !deleting) { setDeleteAudit(null); setDeleteEmail(''); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-destructive" />
              Delete Audit
            </DialogTitle>
            <DialogDescription className="text-xs">
              {deleteStep === 'confirm' && (
                <>Before deleting <strong>{deleteAudit?.project_number}_{deleteAudit?.dc_name}</strong>, a copy of the audit report will be emailed to you for your records.</>
              )}
              {deleteStep === 'emailing' && 'Sending audit report to your email...'}
              {deleteStep === 'done' && 'Report sent! The audit will now be deleted.'}
            </DialogDescription>
          </DialogHeader>

          {deleteStep === 'confirm' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="delete-email" className="text-xs font-mono">Email address for audit backup</Label>
                <Input
                  id="delete-email"
                  type="email"
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="font-mono text-xs"
                />
              </div>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                <Mail className="w-3 h-3" />
                The full audit report will be emailed before deletion
              </p>
            </div>
          )}

          {deleteStep === 'emailing' && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          )}

          <DialogFooter className="gap-2">
            {deleteStep === 'confirm' && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setDeleteAudit(null)} className="font-mono text-xs">
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={!deleteEmail || deleting}
                  className="font-mono text-xs gap-2"
                  onClick={async () => {
                    if (!deleteAudit || !deleteEmail) return;
                    setDeleting(true);
                    setDeleteStep('emailing');

                    try {
                      // Generate audit report via edge function
                      const { data, error: reportError } = await supabase.functions.invoke('send-audit-report', {
                        body: {
                          auditId: deleteAudit.id,
                          recipientEmail: deleteEmail,
                        },
                      });

                      if (reportError) throw reportError;
                      if (data?.error) throw new Error(data.error);

                      // Download the report as HTML file for backup
                      if (data?.reportHtml) {
                        const blob = new Blob([data.reportHtml], { type: 'text/html' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${deleteAudit.project_number}_${deleteAudit.dc_name}_report.html`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }

                      setDeleteStep('done');

                      // Now delete the audit
                      const { error: deleteError } = await supabase
                        .from('audits')
                        .delete()
                        .eq('id', deleteAudit.id);

                      if (deleteError) throw deleteError;

                      queryClient.invalidateQueries({ queryKey: ['audits'] });
                      queryClient.invalidateQueries({ queryKey: ['evidence-count'] });
                      toast({ title: '✅ Audit Deleted', description: `Report downloaded and audit removed.` });
                    } catch (err: any) {
                      toast({ title: 'Delete Failed', description: err.message || 'Could not complete deletion.', variant: 'destructive' });
                    } finally {
                      setDeleting(false);
                      setTimeout(() => setDeleteAudit(null), 1500);
                    }
                  }}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email & Delete
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
