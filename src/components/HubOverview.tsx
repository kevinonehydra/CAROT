import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Globe2, Sparkles, Users, Sprout, BrainCircuit, Building2,
  ShieldCheck, GraduationCap, ArrowRight,
} from 'lucide-react';

interface HubProvider {
  continent?: string | null;
  specialist_category?: string | null;
  capabilities?: string[] | null;
  capability_tags?: string[] | null;
  verified?: boolean | null;
  verification_badges?: string[] | null;
}

interface HubOverviewProps {
  providers: HubProvider[];
  onNavigate: (tab: string) => void;
}

const PILLARS = [
  {
    icon: Globe2,
    title: 'Capability Exchange',
    body: 'Every builder, specialist and operator mapped by what they can do, where they work and the standards they know.',
    cta: 'Find partners',
    tab: 'find',
  },
  {
    icon: Sparkles,
    title: 'TIVA Match',
    body: 'Describe your project — capacity, tier, region, disciplines — and get matched to providers who can deliver it.',
    cta: 'Run a match',
    tab: 'match',
  },
  {
    icon: Users,
    title: 'Build Team Assembly',
    body: 'Generate a complete project team across every discipline, with options, gaps and local-vs-international split.',
    cta: 'Assemble a team',
    tab: 'team',
  },
  {
    icon: Sprout,
    title: 'Inclusive Economy',
    body: 'Surface capable emerging, local and SME specialists who are normally invisible — alongside global partners.',
    cta: 'Explore providers',
    tab: 'inclusive',
  },
  {
    icon: BrainCircuit,
    title: 'Intelligence Layer',
    body: 'Site, build, audit and market intelligence — supply risks, scarce skills and readiness — turned into decisions.',
    cta: 'Open intelligence',
    tab: 'intel',
  },
];

const STEPS = [
  { icon: Globe2, label: 'Find a partner', desc: 'Search verified capability worldwide', tab: 'find' },
  { icon: Users, label: 'Build a team', desc: 'Assemble every discipline', tab: 'team' },
  { icon: BrainCircuit, label: 'Get intelligence', desc: 'Site, build & market signals', tab: 'intel' },
  { icon: ShieldCheck, label: 'Verify & trust', desc: 'Evidence-backed credibility', tab: 'verify' },
  { icon: GraduationCap, label: 'Learn', desc: 'Programs & certification', tab: 'academy' },
];

export default function HubOverview({ providers, onNavigate }: HubOverviewProps) {
  const { data: openOpportunities = 0 } = useQuery({
    queryKey: ['hub-open-opportunities'],
    queryFn: async () => {
      const { count } = await (supabase as any)
        .from('dc_opportunities')
        .select('id', { count: 'exact', head: true })
        .neq('status', 'closed');
      return count ?? 0;
    },
  });

  const stats = useMemo(() => {
    const continents = new Set<string>();
    const disciplines = new Set<string>();
    let verified = 0;
    for (const p of providers) {
      if (p.continent) continents.add(p.continent);
      if (p.specialist_category) disciplines.add(p.specialist_category);
      (p.capabilities ?? []).forEach((c) => disciplines.add(c));
      (p.capability_tags ?? []).forEach((c) => disciplines.add(c));
      if (p.verified || (p.verification_badges ?? []).length > 0) verified += 1;
    }
    return {
      providers: providers.length,
      continents: continents.size,
      disciplines: disciplines.size,
      verified,
    };
  }, [providers]);

  const kpis = [
    { label: 'Providers', value: stats.providers },
    { label: 'Continents', value: stats.continents },
    { label: 'Disciplines', value: stats.disciplines },
    { label: 'Verified', value: stats.verified },
    { label: 'Opportunities', value: openOpportunities },
  ];

  return (
    <div className="space-y-6 mb-10">
      {/* Summary hero card — title + inline live KPI cluster */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-card/60 backdrop-blur-sm p-6 md:p-8"
      >
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary mb-3">
              <Globe2 className="w-3.5 h-3.5" /> Data Center Capability Exchange &amp; Intelligence Hub
            </span>
            <h1 className="text-2xl md:text-3xl font-mono font-bold tracking-tight mb-3">
              Find who can deliver your data center — and the intelligence to build it right.
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              TIVA maps every builder, specialist and operator by real capability, matches them to your project,
              assembles your build team, and layers site, build and market intelligence on top — across every continent.
            </p>
            <div className="flex flex-wrap gap-3 mt-5">
              <Button size="sm" className="gap-2 font-mono" onClick={() => onNavigate('match')}>
                <Sparkles className="w-3.5 h-3.5" /> Match my project
              </Button>
              <Button size="sm" variant="outline" className="gap-2 font-mono" onClick={() => onNavigate('find')}>
                <Globe2 className="w-3.5 h-3.5" /> Browse providers
              </Button>
              <Button size="sm" variant="outline" className="gap-2 font-mono" onClick={() => onNavigate('list')}>
                <Building2 className="w-3.5 h-3.5" /> List your company
              </Button>
            </div>
          </div>

          {/* Live KPI cluster */}
          <div className="grid grid-cols-3 xl:grid-cols-1 xl:auto-cols-max gap-px rounded-xl overflow-hidden border border-border bg-border xl:min-w-[200px]">
            <div className="hidden xl:grid grid-cols-3 gap-px">
              {kpis.slice(0, 3).map((k) => (
                <div key={k.label} className="bg-card px-4 py-3 text-center">
                  <div className="text-xl font-mono font-bold tracking-tight">{k.value}</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mt-0.5">{k.label}</div>
                </div>
              ))}
            </div>
            <div className="hidden xl:grid grid-cols-2 gap-px">
              {kpis.slice(3).map((k) => (
                <div key={k.label} className="bg-card px-4 py-3 text-center">
                  <div className="text-xl font-mono font-bold tracking-tight">{k.value}</div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mt-0.5">{k.label}</div>
                </div>
              ))}
            </div>
            {/* mobile / tablet: simple 3-col strip of all 5 */}
            {kpis.map((k) => (
              <div key={k.label} className="xl:hidden bg-card px-4 py-3 text-center">
                <div className="text-xl font-mono font-bold tracking-tight">{k.value}</div>
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mt-0.5">{k.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Pillars — what the platform does */}
      <section>
        <div className="flex items-center gap-4 mb-3">
          <h2 className="text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            What you can do here
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {PILLARS.map((p) => (
            <button
              key={p.title}
              onClick={() => onNavigate(p.tab)}
              className="group relative text-left rounded-xl border border-border bg-card/50 p-5 hover:border-primary/50 hover:bg-card transition-all overflow-hidden flex flex-col"
            >
              <span className="absolute top-0 left-0 h-full w-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
                <p.icon className="w-4 h-4" />
              </span>
              <h3 className="font-mono font-semibold text-sm mb-1.5">{p.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed flex-1">{p.body}</p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary mt-3 group-hover:gap-2.5 transition-all">
                {p.cta} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* How it works — guided journey rail */}
      <section>
        <div className="flex items-center gap-4 mb-3">
          <h2 className="text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            How TIVA works
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px rounded-xl overflow-hidden border border-border bg-border">
          {STEPS.map((s, i) => (
            <button
              key={s.label}
              onClick={() => onNavigate(s.tab)}
              className="group text-left bg-card/60 hover:bg-card p-4 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-mono text-muted-foreground">0{i + 1}</span>
                <s.icon className="w-4 h-4 text-primary" />
              </div>
              <div className="text-xs font-mono font-semibold leading-snug">{s.label}</div>
              <div className="text-[10px] text-muted-foreground mt-1 leading-snug">{s.desc}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
