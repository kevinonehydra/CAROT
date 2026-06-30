import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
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
    body: 'Every builder, specialist and operator mapped by what they can do, where they work, the standards they know and the project sizes they handle.',
    cta: 'Find partners',
    tab: 'find',
  },
  {
    icon: Sparkles,
    title: 'TIVA Match',
    body: 'Describe your project — capacity, tier, region, disciplines — and get matched to the providers who can actually deliver it.',
    cta: 'Run a match',
    tab: 'match',
  },
  {
    icon: Users,
    title: 'Build Team Assembly',
    body: 'Generate a complete data-center project team across every discipline, with options, gaps and local-vs-international split.',
    cta: 'Assemble a team',
    tab: 'team',
  },
  {
    icon: Sprout,
    title: 'Inclusive Economy',
    body: 'Surface capable emerging, local and SME specialists who are normally invisible — alongside established global partners.',
    cta: 'Explore providers',
    tab: 'inclusive',
  },
  {
    icon: BrainCircuit,
    title: 'Intelligence Layer',
    body: 'Site, build, audit and market intelligence — supply risks, scarce skills and readiness signals — turned into decisions.',
    cta: 'Open intelligence',
    tab: 'intel',
  },
];

const STEPS = [
  { icon: Globe2, label: 'Find a partner', tab: 'find' },
  { icon: Users, label: 'Build a team', tab: 'team' },
  { icon: BrainCircuit, label: 'Get site & build intelligence', tab: 'intel' },
  { icon: Building2, label: 'List your company', tab: 'list' },
  { icon: GraduationCap, label: 'Learn', tab: 'academy' },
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

  const statCards = [
    { label: 'Providers listed', value: stats.providers },
    { label: 'Continents covered', value: stats.continents },
    { label: 'Disciplines mapped', value: stats.disciplines },
    { label: 'Verified companies', value: stats.verified },
    { label: 'Open opportunities', value: openOpportunities },
  ];

  return (
    <div className="space-y-10 mb-10">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="inline-flex items-center gap-2 text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary mb-3">
          <Globe2 className="w-3.5 h-3.5" /> Data Center Capability Exchange &amp; Intelligence Hub
        </span>
        <h1 className="text-3xl md:text-4xl font-mono font-bold tracking-tight mb-3 max-w-3xl">
          Find who can deliver your data center — and the intelligence to build it right.
        </h1>
        <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed">
          TIVA maps every builder, specialist and operator by real capability, then matches them to your project,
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
      </motion.div>

      {/* Live stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {statCards.map((s) => (
          <Card key={s.label} className="bg-card/60">
            <CardContent className="p-4">
              <div className="text-2xl font-mono font-bold tracking-tight">{s.value}</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mt-1">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pillars */}
      <div>
        <h2 className="text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Five pillars
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PILLARS.map((p) => (
            <Card key={p.title} className="bg-card/60 flex flex-col">
              <CardContent className="p-5 flex flex-col flex-1">
                <p.icon className="w-5 h-5 text-primary mb-3" />
                <h3 className="font-mono font-semibold text-sm mb-2">{p.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed flex-1">{p.body}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 font-mono text-xs justify-start px-0 mt-3 text-primary hover:text-primary"
                  onClick={() => onNavigate(p.tab)}
                >
                  {p.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div>
        <h2 className="text-sm font-mono font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          How TIVA works
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {STEPS.map((s, i) => (
            <button
              key={s.label}
              onClick={() => onNavigate(s.tab)}
              className="group text-left rounded-lg border border-border bg-card/60 p-4 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-mono text-muted-foreground">0{i + 1}</span>
                <s.icon className="w-4 h-4 text-primary" />
              </div>
              <div className="text-xs font-mono font-medium leading-snug">{s.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
