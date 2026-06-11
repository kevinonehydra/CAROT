import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle2, Activity, DollarSign, Gauge } from 'lucide-react';
import type { AuditSection } from '@/data/template-sections';

interface CapexFinding {
  subsystem: string; requirement: string; standard?: string; gap: string;
  severity: string; capexImpact: string; estimatedCostBand: string;
}
interface CapexResult {
  targetRating: string; willPass: boolean; headline: string; findings: CapexFinding[];
}
interface CategoryScore { category: string; score: number; verdict: string; keyGap: string; }
interface SimResult {
  targetRating: string; overallScore: number; failureProbability: number;
  predictedOutcome: string; executiveSummary: string; categoryScores: CategoryScore[]; topBlockers: string[];
}

const sevColor = (s: string) => s === 'Critical' ? 'bg-destructive/15 text-destructive border-destructive/30'
  : s === 'Major' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
  : 'bg-primary/15 text-primary border-primary/30';
const verdictColor = (v: string) => v === 'Pass' || v.includes('Likely Pass') ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
  : v === 'At Risk' || v === 'Borderline' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
  : 'text-destructive border-destructive/30 bg-destructive/10';

export default function AuditAnalysis() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [capex, setCapex] = useState<CapexResult | null>(null);
  const [sim, setSim] = useState<SimResult | null>(null);
  const [loadingCapex, setLoadingCapex] = useState(false);
  const [loadingSim, setLoadingSim] = useState(false);

  const { data: audit } = useQuery({
    queryKey: ['audit', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('audits').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const run = async (mode: 'capex' | 'simulation') => {
    if (!audit) return;
    const setLoading = mode === 'capex' ? setLoadingCapex : setLoadingSim;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('audit-intelligence', {
        body: { mode, sections: audit.sections, tier: (audit as any).tier, dcName: (audit as any).dc_name },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (mode === 'capex') setCapex(data); else setSim(data);
    } catch (err: any) {
      toast.error(err?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!audit) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="font-mono text-sm text-muted-foreground">Loading…</p>
    </div>;
  }

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/audit/${id}`)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Audit
          </Button>
          <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary">Design Intelligence</span>
        </div>
      </header>

      <main className="container max-w-4xl py-8">
        <h1 className="text-2xl font-mono font-bold mb-1">{(audit as any).dc_name || 'Audit'}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          CAPEX Risk Engine & Audit Simulation against {(audit as any).tier || 'TIA-942'} requirements.
        </p>

        <Tabs defaultValue="capex">
          <TabsList className="mb-6">
            <TabsTrigger value="capex" className="font-mono text-xs gap-2"><DollarSign className="w-3.5 h-3.5" /> CAPEX Risk Engine</TabsTrigger>
            <TabsTrigger value="sim" className="font-mono text-xs gap-2"><Gauge className="w-3.5 h-3.5" /> Audit Simulation</TabsTrigger>
          </TabsList>

          <TabsContent value="capex">
            {!capex && (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center">
                  <DollarSign className="w-8 h-8 mx-auto mb-3 text-primary/50" />
                  <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
                    Run your collected findings through the CAPEX Risk Engine to see whether the design will pass the
                    target rating — and the capital cost to close each gap.
                  </p>
                  <Button onClick={() => run('capex')} disabled={loadingCapex} className="gap-2 font-mono">
                    {loadingCapex ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                    {loadingCapex ? 'Analysing…' : 'Run CAPEX Risk Analysis'}
                  </Button>
                </CardContent>
              </Card>
            )}
            {capex && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <Card className={capex.willPass ? 'border-emerald-500/30' : 'border-destructive/30'}>
                  <CardContent className="pt-6 flex items-start gap-3">
                    {capex.willPass ? <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-6 h-6 text-destructive shrink-0" />}
                    <div>
                      <Badge variant="outline" className={`font-mono mb-2 ${capex.willPass ? verdictColor('Pass') : verdictColor('Fail')}`}>
                        {capex.willPass ? 'PASS' : 'FAIL'} · {capex.targetRating}
                      </Badge>
                      <p className="text-sm font-medium text-foreground">{capex.headline}</p>
                    </div>
                  </CardContent>
                </Card>
                {capex.findings?.map((f, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="pt-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-primary">{f.subsystem}</span>
                        <div className="flex gap-2">
                          <Badge variant="outline" className={`text-[9px] font-mono ${sevColor(f.severity)}`}>{f.severity}</Badge>
                          <Badge variant="outline" className="text-[9px] font-mono">{f.estimatedCostBand}</Badge>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-foreground">{f.requirement}</p>
                      <p className="text-xs text-muted-foreground"><span className="text-foreground/80">Gap:</span> {f.gap}</p>
                      <p className="text-xs text-muted-foreground"><span className="text-foreground/80">CAPEX:</span> {f.capexImpact}</p>
                      {f.standard && <p className="text-[10px] font-mono text-primary">{f.standard}</p>}
                    </CardContent>
                  </Card>
                ))}
                <Button variant="outline" onClick={() => run('capex')} disabled={loadingCapex} className="gap-2 font-mono text-xs">
                  {loadingCapex ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Re-run
                </Button>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="sim">
            {!sim && (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center">
                  <Gauge className="w-8 h-8 mx-auto mb-3 text-primary/50" />
                  <p className="text-sm text-muted-foreground mb-4 max-w-md mx-auto">
                    Simulate a formal certification audit to get a readiness score, failure probability, and the top
                    blockers before the real assessment.
                  </p>
                  <Button onClick={() => run('simulation')} disabled={loadingSim} className="gap-2 font-mono">
                    {loadingSim ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                    {loadingSim ? 'Simulating…' : 'Simulate Audit'}
                  </Button>
                </CardContent>
              </Card>
            )}
            {sim && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <Card className="border-border"><CardContent className="pt-6 text-center">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Readiness</p>
                    <p className="text-3xl font-mono font-bold">{sim.overallScore}<span className="text-base text-muted-foreground">/100</span></p>
                  </CardContent></Card>
                  <Card className="border-border"><CardContent className="pt-6 text-center">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Failure Prob.</p>
                    <p className="text-3xl font-mono font-bold text-destructive">{sim.failureProbability}%</p>
                  </CardContent></Card>
                  <Card className="border-border"><CardContent className="pt-6 text-center">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Outcome</p>
                    <Badge variant="outline" className={`font-mono mt-2 ${verdictColor(sim.predictedOutcome)}`}>{sim.predictedOutcome}</Badge>
                  </CardContent></Card>
                </div>
                <Card className="border-border"><CardContent className="pt-5">
                  <p className="text-sm text-foreground/90 leading-relaxed">{sim.executiveSummary}</p>
                </CardContent></Card>
                <Card className="border-border">
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-mono">Category Breakdown</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {sim.categoryScores?.map((c, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{c.category}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-muted-foreground">{c.score}/100</span>
                            <Badge variant="outline" className={`text-[9px] font-mono ${verdictColor(c.verdict)}`}>{c.verdict}</Badge>
                          </div>
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5">
                          <div className="bg-primary h-1.5 rounded-full" style={{ width: `${c.score}%` }} />
                        </div>
                        <p className="text-xs text-muted-foreground">{c.keyGap}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                {sim.topBlockers?.length > 0 && (
                  <Card className="border-destructive/30">
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-mono flex items-center gap-2 text-destructive"><AlertTriangle className="w-4 h-4" /> Top Blockers</CardTitle></CardHeader>
                    <CardContent>
                      <ul className="space-y-1.5">
                        {sim.topBlockers.map((b, i) => <li key={i} className="text-sm text-foreground/90 flex gap-2"><span className="text-destructive">•</span>{b}</li>)}
                      </ul>
                    </CardContent>
                  </Card>
                )}
                <Button variant="outline" onClick={() => run('simulation')} disabled={loadingSim} className="gap-2 font-mono text-xs">
                  {loadingSim ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Re-run
                </Button>
              </motion.div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
