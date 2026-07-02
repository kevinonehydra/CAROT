import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, MapPin, AlertTriangle, CheckCircle2, Building2, Sparkles } from 'lucide-react';

const TENANT_TYPES = [
  { value: 'hyperscaler', label: 'Hyperscaler', desc: 'Cloud-scale, 100+ MW, large land bank' },
  { value: 'enterprise', label: 'Enterprise', desc: 'Single-company private facility' },
  { value: 'colocation', label: 'Colocation', desc: 'Carrier-neutral, multi-tenant' },
  { value: 'edge', label: 'Edge', desc: 'Small, low-latency, near users' },
  { value: 'sovereign', label: 'Sovereign / Government', desc: 'Data residency, max security' },
];

interface SiteForm {
  location: string;
  landSize: string;
  powerAvailability: string;
  fiberConnectivity: string;
  waterAvailability: string;
  nearbyHazards: string;
  floodZone: string;
  seismic: string;
  airportProximity: string;
  notes: string;
}

const emptyForm: SiteForm = {
  location: '', landSize: '', powerAvailability: '', fiberConnectivity: '', waterAvailability: '',
  nearbyHazards: '', floodZone: '', seismic: '', airportProximity: '', notes: '',
};

interface Result {
  suitabilityScore: number;
  tenantFitVerdict: string;
  verdictSummary: string;
  recommendedRating: string;
  disqualifiers: { issue: string; standard?: string; impact: string }[];
  strengths: string[];
  recommendations: { action: string; priority: string }[];
}

const verdictColor = (v: string) => {
  if (v.includes('Excellent') || v.includes('Good')) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (v.includes('Conditional')) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  return 'text-destructive border-destructive/30 bg-destructive/10';
};

const priorityColor = (p: string) => {
  if (p === 'Critical') return 'bg-destructive/15 text-destructive border-destructive/30';
  if (p === 'High') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  if (p === 'Medium') return 'bg-primary/15 text-primary border-primary/30';
  return 'bg-muted text-muted-foreground border-border';
};

export default function SiteAdvisor() {
  const navigate = useNavigate();
  const [tenantType, setTenantType] = useState('');
  const [form, setForm] = useState<SiteForm>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const set = (k: keyof SiteForm, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleEvaluate = async () => {
    if (!tenantType) { toast.error('Select a target tenant type'); return; }
    if (!form.location.trim()) { toast.error('Enter the site location'); return; }
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('site-advisor', {
        body: { tenantType, site: form },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data as Result);
    } catch (err: any) {
      toast.error(err?.message || 'Evaluation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background bg-grid">
      <Helmet>
        <title>Data Centre Site Advisor — TIA-942 Suitability | CARROTT</title>
        <meta name="description" content="Free TIA-942 site selection tool. Score a candidate data centre site for tenant fit, flag disqualifiers, and find the Rated level it can realistically support." />
        <link rel="canonical" href="https://mobile-audit-wiz.lovable.app/site-advisor" />
        <meta property="og:title" content="Data Centre Site Advisor — TIA-942 Suitability | CARROTT" />
        <meta property="og:description" content="Free TIA-942 site selection tool to score data centre site suitability and tenant fit." />
        <meta property="og:url" content="https://mobile-audit-wiz.lovable.app/site-advisor" />
      </Helmet>
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </Button>
          <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary">Public Tool · No Sign-in</span>
        </div>
      </header>

      <main className="container max-w-5xl py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <span className="inline-flex items-center gap-2 text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary mb-3">
            <MapPin className="w-3.5 h-3.5" /> Site Selection Advisor
          </span>
          <h1 className="text-3xl md:text-4xl font-mono font-bold tracking-tight mb-3">
            Choose the right site for the right tenant
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
            Tell us the tenant you want to attract and describe the candidate site. Our TIA-942-B engine scores
            suitability, flags hard disqualifiers (e.g. a fuel station next door is a fire risk), and tells you the
            Rated level the site can realistically support.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-mono flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" /> Target Tenant & Site
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono">Target tenant type</Label>
                <Select value={tenantType} onValueChange={setTenantType}>
                  <SelectTrigger><SelectValue placeholder="Select tenant you want to attract" /></SelectTrigger>
                  <SelectContent>
                    {TENANT_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        <span className="font-medium">{t.label}</span>
                        <span className="text-muted-foreground"> — {t.desc}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <Field label="Site location (city / region)" value={form.location} onChange={v => set('location', v)} placeholder="e.g. Nairobi, Kenya" />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Land size" value={form.landSize} onChange={v => set('landSize', v)} placeholder="e.g. 5 hectares" />
                  <Field label="Power availability" value={form.powerAvailability} onChange={v => set('powerAvailability', v)} placeholder="e.g. 2x 33kV feeds, 20 MW" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Fiber connectivity" value={form.fiberConnectivity} onChange={v => set('fiberConnectivity', v)} placeholder="e.g. 3 carriers, diverse routes" />
                  <Field label="Water availability" value={form.waterAvailability} onChange={v => set('waterAvailability', v)} placeholder="e.g. municipal + borehole" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Flood zone status" value={form.floodZone} onChange={v => set('floodZone', v)} placeholder="e.g. outside 100-yr flood plain" />
                  <Field label="Seismic profile" value={form.seismic} onChange={v => set('seismic', v)} placeholder="e.g. low seismic zone" />
                </div>
                <Field label="Distance to nearest airport" value={form.airportProximity} onChange={v => set('airportProximity', v)} placeholder="e.g. 12 km, not in flight path" />
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Nearby hazards / adjacent land use</Label>
                  <Textarea
                    value={form.nearbyHazards}
                    onChange={e => set('nearbyHazards', e.target.value)}
                    placeholder="e.g. fuel station 50m east, residential to the north, highway 200m away, no chemical plants nearby"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Other notes (optional)</Label>
                  <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Anything else relevant" rows={2} />
                </div>
              </div>

              <Button onClick={handleEvaluate} disabled={loading} className="w-full gap-2 font-mono">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loading ? 'Evaluating site…' : 'Evaluate Site'}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {!result && !loading && (
              <Card className="border-dashed border-border h-full flex items-center justify-center min-h-[300px]">
                <CardContent className="text-center text-muted-foreground text-sm py-10">
                  <MapPin className="w-8 h-8 mx-auto mb-3 opacity-40" />
                  Your suitability report will appear here.
                </CardContent>
              </Card>
            )}

            {loading && (
              <Card className="border-border h-full flex items-center justify-center min-h-[300px]">
                <CardContent className="text-center py-10">
                  <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground font-mono">Analysing against TIA-942-B…</p>
                </CardContent>
              </Card>
            )}

            {result && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <Card className="border-border">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Suitability Score</p>
                        <p className="text-4xl font-mono font-bold text-foreground">{result.suitabilityScore}<span className="text-lg text-muted-foreground">/100</span></p>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge className={`font-mono ${verdictColor(result.tenantFitVerdict)}`} variant="outline">{result.tenantFitVerdict}</Badge>
                        <p className="text-xs font-mono text-primary">{result.recommendedRating}</p>
                      </div>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">{result.verdictSummary}</p>
                  </CardContent>
                </Card>

                {result.disqualifiers?.length > 0 && (
                  <Card className="border-destructive/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-mono flex items-center gap-2 text-destructive">
                        <AlertTriangle className="w-4 h-4" /> Red Flags & Disqualifiers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {result.disqualifiers.map((d, i) => (
                        <div key={i} className="border-l-2 border-destructive/50 pl-3">
                          <p className="text-sm font-medium text-foreground">{d.issue}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{d.impact}</p>
                          {d.standard && <p className="text-[10px] font-mono text-primary mt-1">{d.standard}</p>}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {result.strengths?.length > 0 && (
                  <Card className="border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-mono flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" /> Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1.5">
                        {result.strengths.map((s, i) => (
                          <li key={i} className="text-sm text-foreground/90 flex gap-2"><span className="text-emerald-400">•</span>{s}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {result.recommendations?.length > 0 && (
                  <Card className="border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-mono">Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {result.recommendations.map((r, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Badge variant="outline" className={`text-[9px] font-mono shrink-0 ${priorityColor(r.priority)}`}>{r.priority}</Badge>
                          <p className="text-sm text-foreground/90">{r.action}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-mono">{label}</Label>
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}
