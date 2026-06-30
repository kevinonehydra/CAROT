import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Globe2, Sparkles, Users, Sprout, BrainCircuit, Building2,
  ShieldCheck, GraduationCap, ArrowRight, TrendingUp,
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
  { icon: Globe2, title: 'Capability Exchange', body: 'Builders, specialists and operators mapped by real capability, region and standards.', cta: 'Find partners', tab: 'find', accent: 'bg-blue-50 text-blue-600 border-blue-100' },
  { icon: Sparkles, title: 'TIVA Match', body: 'Describe your project and get matched to providers who can actually deliver it.', cta: 'Run a match', tab: 'match', accent: 'bg-violet-50 text-violet-600 border-violet-100' },
  { icon: Users, title: 'Build Team', body: 'Assemble a complete project team across every discipline, with gaps flagged.', cta: 'Assemble a team', tab: 'team', accent: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { icon: Sprout, title: 'Inclusive Economy', body: 'Surface capable emerging, local and SME specialists alongside global partners.', cta: 'Explore', tab: 'inclusive', accent: 'bg-amber-50 text-amber-600 border-amber-100' },
  { icon: BrainCircuit, title: 'Intelligence', body: 'Site, build, audit and market signals turned into confident decisions.', cta: 'Open intelligence', tab: 'intel', accent: 'bg-rose-50 text-rose-600 border-rose-100' },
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
    const continents = new Map<string, number>();
    const disciplines = new Set<string>();
    let verified = 0;
    for (const p of providers) {
      if (p.continent) continents.set(p.continent, (continents.get(p.continent) ?? 0) + 1);
      if (p.specialist_category) disciplines.add(p.specialist_category);
      (p.capabilities ?? []).forEach((c) => disciplines.add(c));
      (p.capability_tags ?? []).forEach((c) => disciplines.add(c));
      if (p.verified || (p.verification_badges ?? []).length > 0) verified += 1;
    }
    const continentList = Array.from(continents.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    return {
      providers: providers.length,
      continents: continents.size,
      disciplines: disciplines.size,
      verified,
      continentList,
      maxContinent: continentList[0]?.count ?? 1,
    };
  }, [providers]);

  const verifiedPct = stats.providers ? Math.round((stats.verified / stats.providers) * 100) : 0;
  const ringCirc = 2 * Math.PI * 42;

  const kpis = [
    { label: 'Providers', value: stats.providers, icon: Building2 },
    { label: 'Continents', value: stats.continents, icon: Globe2 },
    { label: 'Disciplines', value: stats.disciplines, icon: BrainCircuit },
    { label: 'Open opportunities', value: openOpportunities, icon: TrendingUp },
  ];

  return (
    <div className="mb-10 rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-200/50 overflow-hidden">
      {/* Header band */}
      <div className="px-6 md:px-10 pt-8 pb-6 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
        <span className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-blue-600 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" /> Capability Exchange &amp; Intelligence Hub
        </span>
        <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl md:text-[2rem] leading-tight font-bold tracking-tight text-slate-900">
              Find who can deliver your data center — and the intelligence to build it right.
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed mt-3">
              TIVA maps every builder, specialist and operator by real capability, matches them to your project,
              assembles your build team, and layers site, build and market intelligence on top — across every continent.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button size="sm" className="gap-2 bg-blue-600 hover:bg-blue-700 text-white" onClick={() => onNavigate('match')}>
              <Sparkles className="w-3.5 h-3.5" /> Match my project
            </Button>
            <Button size="sm" variant="outline" className="gap-2 border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => onNavigate('find')}>
              <Globe2 className="w-3.5 h-3.5" /> Browse
            </Button>
            <Button size="sm" variant="outline" className="gap-2 border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => onNavigate('list')}>
              <Building2 className="w-3.5 h-3.5" /> List company
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-10 space-y-8">
        {/* KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k, i) => (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <k.icon className="w-4 h-4 text-slate-400" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
              <div className="text-3xl font-bold tracking-tight text-slate-900">{k.value}</div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mt-1">{k.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Infographics row: coverage bars + verification ring */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Continental coverage */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-slate-900">Coverage by continent</h3>
              <button onClick={() => onNavigate('find')} className="text-xs font-semibold text-blue-600 hover:underline">View map</button>
            </div>
            {stats.continentList.length === 0 ? (
              <p className="text-sm text-slate-400">No providers listed yet.</p>
            ) : (
              <div className="space-y-3.5">
                {stats.continentList.slice(0, 6).map((c, i) => (
                  <div key={c.name}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700">{c.name}</span>
                      <span className="text-slate-400 tabular-nums">{c.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(c.count / stats.maxContinent) * 100}%` }}
                        transition={{ duration: 0.7, delay: i * 0.08 }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verification ring */}
          <div className="rounded-2xl border border-slate-200 p-6 flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-bold text-slate-900 self-start mb-2">Verified network</h3>
            <div className="relative w-32 h-32 my-2">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="9" />
                <motion.circle
                  cx="50" cy="50" r="42" fill="none" stroke="#10b981" strokeWidth="9" strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  initial={{ strokeDashoffset: ringCirc }}
                  animate={{ strokeDashoffset: ringCirc - (ringCirc * verifiedPct) / 100 }}
                  transition={{ duration: 1 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">{verifiedPct}%</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">verified</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              {stats.verified} of {stats.providers} providers carry evidence-backed verification badges.
            </p>
            <button onClick={() => onNavigate('verify')} className="text-xs font-semibold text-emerald-600 hover:underline mt-3">
              Verify your company
            </button>
          </div>
        </div>

        {/* Pillars */}
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">What you can do here</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {PILLARS.map((p) => (
              <button
                key={p.title}
                onClick={() => onNavigate(p.tab)}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60 transition-all flex flex-col"
              >
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${p.accent}`}>
                  <p.icon className="w-4.5 h-4.5" />
                </span>
                <h3 className="font-bold text-sm text-slate-900 mb-1.5">{p.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed flex-1">{p.body}</p>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 mt-3 group-hover:gap-2.5 transition-all">
                  {p.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-3">How TIVA works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {STEPS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => onNavigate(s.tab)}
                className="group relative text-left rounded-2xl border border-slate-200 bg-slate-50/50 p-4 hover:bg-white hover:border-slate-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:text-blue-600 group-hover:border-blue-200">
                    0{i + 1}
                  </span>
                  <s.icon className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">{s.label}</div>
                <div className="text-[10px] text-slate-500 mt-1 leading-snug">{s.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
