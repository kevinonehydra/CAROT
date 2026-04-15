import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Download, Loader2, Shield, Sparkles, AlertTriangle, AlertOctagon, Info, CheckCircle, DollarSign, Clock, Package, Wrench } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import type { AuditSection } from '@/data/template-sections';

interface RemediationItem {
  id: string;
  section: string;
  sectionId: string;
  issue: string;
  severity: 'Critical' | 'Major' | 'Minor' | 'Observation';
  standardClause: string;
  remediationAction: string;
  equipment: string;
  specification: string;
  quantity: number;
  spareRecommendation: string;
  estimatedCostUSD: string;
  priority: 'Immediate' | '30 Days' | '90 Days' | '6 Months';
  supplier: string;
}

interface RemediationPlan {
  summary: string;
  totalEstimatedBudget: string;
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  observationCount: number;
  items: RemediationItem[];
}

const severityConfig: Record<string, { color: string; icon: typeof AlertOctagon; bg: string }> = {
  Critical: { color: 'text-red-500', icon: AlertOctagon, bg: 'bg-red-500/10 border-red-500/20' },
  Major: { color: 'text-orange-500', icon: AlertTriangle, bg: 'bg-orange-500/10 border-orange-500/20' },
  Minor: { color: 'text-amber-500', icon: Info, bg: 'bg-amber-500/10 border-amber-500/20' },
  Observation: { color: 'text-blue-500', icon: Info, bg: 'bg-blue-500/10 border-blue-500/20' },
};

const priorityConfig: Record<string, string> = {
  'Immediate': 'bg-red-500/10 text-red-500 border-red-500/20',
  '30 Days': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  '90 Days': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  '6 Months': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
};

const Remediation = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [plan, setPlan] = useState<RemediationPlan | null>(null);
  const [generating, setGenerating] = useState(false);

  const { data: audit } = useQuery({
    queryKey: ['audit', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('audits').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: org } = useQuery({
    queryKey: ['org-for-remediation'],
    queryFn: async () => {
      if (!audit?.organization_id) return null;
      const { data } = await supabase.from('organizations').select('*').eq('id', audit.organization_id).single();
      return data;
    },
    enabled: !!audit?.organization_id,
  });

  const handleGenerate = async () => {
    if (!audit) return;
    setGenerating(true);
    toast({ title: '🤖 Generating Remediation Plan', description: 'AI is analyzing all findings...' });

    try {
      const { data, error } = await supabase.functions.invoke('generate-remediation', {
        body: {
          sections: audit.sections,
          tier: audit.tier,
          dcName: audit.dc_name,
          projectNumber: audit.project_number,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (!data?.remediation) throw new Error('No remediation plan returned');

      setPlan(data.remediation);
      toast({ title: '✅ Remediation Plan Generated', description: `${data.remediation.items?.length || 0} remediation items identified.` });
    } catch (err: any) {
      console.error('Remediation generation error:', err);
      toast({ title: 'Generation Failed', description: err.message || 'Could not generate remediation plan.', variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = () => {
    if (!plan || !audit) return;
    // Build CSV
    const headers = ['Item ID', 'Section', 'Issue', 'Severity', 'Standard Clause', 'Remediation Action', 'Equipment', 'Specification', 'Qty', 'Spare Parts', 'Est. Cost (USD)', 'Priority', 'Supplier'];
    const rows = plan.items.map(item => [
      item.id, item.section, `"${item.issue.replace(/"/g, '""')}"`, item.severity, item.standardClause,
      `"${item.remediationAction.replace(/"/g, '""')}"`, `"${item.equipment.replace(/"/g, '""')}"`,
      `"${item.specification.replace(/"/g, '""')}"`, item.quantity, `"${item.spareRecommendation.replace(/"/g, '""')}"`,
      item.estimatedCostUSD, item.priority, `"${item.supplier.replace(/"/g, '""')}"`
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${audit.project_number}_${audit.dc_name}_Remediation_Plan.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50 print:hidden">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/audit/${audit.id}/report`)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Report
          </Button>
          <div className="flex gap-2">
            {!plan && (
              <Button size="sm" onClick={handleGenerate} disabled={generating} className="gap-2 font-mono text-xs">
                {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {generating ? 'Generating...' : 'Generate Remediation Plan'}
              </Button>
            )}
            {plan && (
              <>
                <Button size="sm" variant="outline" onClick={handleGenerate} disabled={generating} className="gap-2 font-mono text-xs">
                  {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Regenerate
                </Button>
                <Button size="sm" onClick={handleExport} className="gap-2 font-mono text-xs">
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </Button>
                <Button size="sm" variant="outline" onClick={() => window.print()} className="gap-2 font-mono text-xs">
                  <Download className="w-3.5 h-3.5" /> Print / PDF
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container max-w-5xl py-6 space-y-6">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2 py-4">
          {org?.logo_url && <img src={org.logo_url} alt={org.name} className="w-16 h-16 object-contain mx-auto mb-2" />}
          <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Remediation Plan</p>
          <h1 className="font-mono text-lg font-bold text-foreground">
            {audit.project_number}_{audit.dc_name}
          </h1>
          <p className="text-xs text-muted-foreground">
            {audit.tier && <Badge variant="outline" className="mr-2 text-[10px]">{audit.tier}</Badge>}
            {audit.revision} · {audit.location}
          </p>
        </motion.div>

        {!plan && !generating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Wrench className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-sm font-mono font-semibold text-foreground mb-2">No Remediation Plan Yet</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto mb-6">
              Click "Generate Remediation Plan" to let AI analyze all audit findings and produce a structured remediation report with equipment recommendations, cost estimates, and supplier information.
            </p>
            <Button onClick={handleGenerate} className="gap-2 font-mono text-xs">
              <Sparkles className="w-3.5 h-3.5" /> Generate Remediation Plan
            </Button>
          </motion.div>
        )}

        {generating && (
          <div className="text-center py-16 space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-sm font-mono text-primary">Analyzing all audit findings...</p>
            <p className="text-xs text-muted-foreground">This may take a moment</p>
          </div>
        )}

        {plan && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Executive Summary */}
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" /> Executive Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-foreground whitespace-pre-wrap mb-4">{plan.summary}</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="bg-card border border-border rounded-lg p-3 text-center">
                    <DollarSign className="w-4 h-4 mx-auto text-primary mb-1" />
                    <p className="text-[10px] font-mono text-muted-foreground">TOTAL BUDGET</p>
                    <p className="text-xs font-bold text-foreground">{plan.totalEstimatedBudget}</p>
                  </div>
                  <div className={`rounded-lg p-3 text-center border ${severityConfig.Critical.bg}`}>
                    <p className="text-lg font-bold text-red-500">{plan.criticalCount}</p>
                    <p className="text-[10px] font-mono text-red-500">CRITICAL</p>
                  </div>
                  <div className={`rounded-lg p-3 text-center border ${severityConfig.Major.bg}`}>
                    <p className="text-lg font-bold text-orange-500">{plan.majorCount}</p>
                    <p className="text-[10px] font-mono text-orange-500">MAJOR</p>
                  </div>
                  <div className={`rounded-lg p-3 text-center border ${severityConfig.Minor.bg}`}>
                    <p className="text-lg font-bold text-amber-500">{plan.minorCount}</p>
                    <p className="text-[10px] font-mono text-amber-500">MINOR</p>
                  </div>
                  <div className={`rounded-lg p-3 text-center border ${severityConfig.Observation.bg}`}>
                    <p className="text-lg font-bold text-blue-500">{plan.observationCount}</p>
                    <p className="text-[10px] font-mono text-blue-500">OBSERVATION</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Remediation Table */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" /> Remediation Items ({plan.items.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-border text-left">
                        <th className="p-2 text-muted-foreground">ID</th>
                        <th className="p-2 text-muted-foreground">Section</th>
                        <th className="p-2 text-muted-foreground min-w-[200px]">Issue</th>
                        <th className="p-2 text-muted-foreground">Severity</th>
                        <th className="p-2 text-muted-foreground">Standard</th>
                        <th className="p-2 text-muted-foreground min-w-[180px]">Remediation</th>
                        <th className="p-2 text-muted-foreground min-w-[160px]">Equipment</th>
                        <th className="p-2 text-muted-foreground">Qty</th>
                        <th className="p-2 text-muted-foreground min-w-[120px]">Spares</th>
                        <th className="p-2 text-muted-foreground">Cost (USD)</th>
                        <th className="p-2 text-muted-foreground">Priority</th>
                        <th className="p-2 text-muted-foreground min-w-[140px]">Supplier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.items.map((item, idx) => {
                        const sev = severityConfig[item.severity] || severityConfig.Observation;
                        const SevIcon = sev.icon;
                        return (
                          <tr key={idx} className="border-b border-border hover:bg-muted/30 transition-colors">
                            <td className="p-2 text-primary font-semibold">{item.id}</td>
                            <td className="p-2 text-foreground">{item.section}</td>
                            <td className="p-2 text-foreground">{item.issue}</td>
                            <td className="p-2">
                              <Badge variant="outline" className={`text-[9px] gap-1 ${sev.bg}`}>
                                <SevIcon className="w-2.5 h-2.5" />
                                {item.severity}
                              </Badge>
                            </td>
                            <td className="p-2 text-primary">{item.standardClause}</td>
                            <td className="p-2 text-foreground">{item.remediationAction}</td>
                            <td className="p-2">
                              <span className="text-foreground font-semibold">{item.equipment}</span>
                              <br />
                              <span className="text-muted-foreground text-[10px]">{item.specification}</span>
                            </td>
                            <td className="p-2 text-foreground text-center">{item.quantity}</td>
                            <td className="p-2 text-muted-foreground">{item.spareRecommendation}</td>
                            <td className="p-2 text-foreground font-semibold">{item.estimatedCostUSD}</td>
                            <td className="p-2">
                              <Badge variant="outline" className={`text-[9px] gap-1 ${priorityConfig[item.priority] || ''}`}>
                                <Clock className="w-2.5 h-2.5" />
                                {item.priority}
                              </Badge>
                            </td>
                            <td className="p-2 text-muted-foreground">{item.supplier}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Footer */}
            <div className="text-center py-4 border-t border-border space-y-1">
              <p className="text-[10px] font-mono text-muted-foreground">
                Remediation Plan generated by AI · {new Date().toLocaleDateString()} · For {audit.project_number}_{audit.dc_name}
              </p>
              <p className="text-[10px] font-mono text-muted-foreground/60">
                Note: Cost estimates are indicative and should be verified with suppliers. All items should be procured through authorized channels.
              </p>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Remediation;
