import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import {
  ArrowRight, Globe2, Layers, ShieldCheck, BrainCircuit, TrendingUp,
  Building2, Users, Target, Sparkles, LineChart, Landmark, CheckCircle2,
} from 'lucide-react';
import { Logo } from '@/components/Logo';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.6 },
};

const staggerContainer = {
  initial: {},
  whileInView: { transition: { staggerChildren: 0.08 } },
  viewport: { once: true },
};

const staggerItem = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  viewport: { once: true },
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary mb-4">
      {children}
    </span>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl md:text-3xl font-mono font-bold text-foreground leading-tight tracking-tight mb-4">
      {children}
    </h2>
  );
}

const MARKET = [
  { value: '$400B+', label: 'Annual global data center capex, growing double digits on AI demand' },
  { value: '7 stages', label: 'Plan, source, build, verify and operate — one connected workflow' },
  { value: 'Two-sided', label: 'Demand (operators & developers) meets supply (builders & specialists)' },
];

const THESIS = [
  {
    icon: Globe2,
    title: 'A fragmented, offline market',
    body: 'Data center delivery today runs on spreadsheets, personal networks and word of mouth. There is no trusted, structured way to find, rank and assemble the specialists who actually build critical infrastructure.',
  },
  {
    icon: Layers,
    title: 'The connective layer',
    body: 'CAROT maps every builder, supplier and operator by real capability, region and standards — then matches them to projects and assembles complete build teams with gaps flagged.',
  },
  {
    icon: ShieldCheck,
    title: 'Trust is the moat',
    body: 'Evidence-backed verification tiers and a 10-point turnkey qualification gate make credibility portable. As the graph of verified capability grows, switching cost and network effects compound.',
  },
  {
    icon: BrainCircuit,
    title: 'Intelligence on top',
    body: 'Site readiness (TIA-942 / Uptime Tier), CAPEX risk, logistics and market signals turn the marketplace into a decision engine — the layer operators return to, not just transact on.',
  },
];

const WHY_NOW = [
  { icon: TrendingUp, title: 'AI-driven demand', desc: 'Hyperscale and sovereign AI buildouts are outpacing the supply of qualified delivery capacity worldwide.' },
  { icon: Users, title: 'Capability shortage', desc: 'The bottleneck is people and proven specialists — exactly what a verified capability graph solves.' },
  { icon: Landmark, title: 'Standards pressure', desc: 'Rising scrutiny on resilience and compliance makes evidence-backed trust a requirement, not a nicety.' },
];

const AFRICA = [
  { icon: Globe2, title: 'Fastest-growing demand', desc: 'Cloud localisation, data-sovereignty rules and a young digital population are pulling data center investment onto the continent.' },
  { icon: Users, title: 'Capacity is the constraint', desc: 'Verified builders, specialists and standards-aligned delivery are scarce — the exact gap CAROT closes with a capability graph.' },
  { icon: BrainCircuit, title: 'Leapfrog with intelligence', desc: 'Site-readiness, CAPEX-risk and energy-efficiency intelligence help African operators build right the first time, avoiding costly rework.' },
];

const TRACTION = [
  { icon: CheckCircle2, title: 'Product live end-to-end', desc: 'Planning, readiness scoring, matching, team assembly, verification, logistics and intelligence are all built and usable today.' },
  { icon: ShieldCheck, title: 'Secure, real backend', desc: 'Row-level-security-hardened database, authentication, role-based portals and edge functions — not a clickable mockup.' },
  { icon: Sparkles, title: 'Demo-ready network', desc: 'A dedicated illustrative dataset shows exactly how the platform performs with an active network, with zero fabricated live data.' },
];

const USE_OF_FUNDS = [
  { pct: '40%', label: 'Go-to-market & network liquidity', desc: 'Seed both sides of the marketplace in priority regions and land anchor operators.' },
  { pct: '35%', label: 'Product & intelligence engines', desc: 'Deepen matching, verification and AI-driven site, CAPEX and logistics intelligence.' },
  { pct: '15%', label: 'Trust & compliance', desc: 'Formal verification workflows, certifications and enterprise-grade security posture.' },
  { pct: '10%', label: 'Team', desc: 'Key hires across engineering, marketplace operations and partnerships.' },
];

const Investors = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Invest in CAROT — The Capability Layer for Data Center Delivery</title>
        <meta name="description" content="CAROT is the trusted capability, verification and intelligence layer for the global data center buildout. See the market thesis, why now, current traction and the funding roadmap." />
        <link rel="canonical" href="https://ahware.io/investors" />
        <meta property="og:title" content="Invest in CAROT — The Capability Layer for Data Center Delivery" />
        <meta property="og:description" content="The trusted capability, verification and intelligence layer for the global data center buildout." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ahware.io/investors" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Nav */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <Logo variant="icon" className="h-6 w-auto" />
            <span className="text-xs font-mono font-semibold tracking-wider text-foreground">CAROT</span>
            <span className="text-[9px] font-mono text-muted-foreground tracking-[0.15em] uppercase hidden sm:inline">
              Infrastructure Intelligence
            </span>
          </button>
          <div className="flex items-center gap-2">
            <Button onClick={() => navigate('/about')} variant="ghost" size="sm" className="font-mono text-[11px] h-8 text-muted-foreground">
              About
            </Button>
            <Button onClick={() => navigate('/auth')} variant="outline" size="sm" className="font-mono text-[11px] h-8">
              Sign In
            </Button>
            <Button onClick={() => navigate('/auth')} size="sm" className="font-mono text-[11px] h-8">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-24 md:py-32">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="space-y-6">
            <SectionLabel>For Investors</SectionLabel>
            <h1 className="text-3xl md:text-5xl font-mono font-bold text-foreground leading-[1.1] tracking-tight">
              The capability layer for the{' '}
              <span className="text-gradient-primary">global data center buildout</span>.
            </h1>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-2xl">
              CAROT maps who can deliver critical infrastructure, verifies that they can, matches
              them to projects, and layers the intelligence to build it right — turning a fragmented,
              offline market into a trusted, structured network.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button onClick={() => navigate('/marketplace')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Explore the platform <ArrowRight className="w-3.5 h-3.5" />
              </Button>
              <Button onClick={() => navigate('/about')} variant="outline" size="sm" className="font-mono text-xs h-10 px-6">
                How it works
              </Button>
            </div>
          </motion.div>

          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4 mt-14">
            {MARKET.map((m, i) => (
              <motion.div key={i} {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6">
                <div className="text-2xl font-mono font-bold text-gradient-primary mb-2">{m.value}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">{m.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Thesis */}
      <section className="py-20 md:py-28 border-t border-border/50">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-10">
            <SectionLabel>The Thesis</SectionLabel>
            <SectionHeading>Why this becomes an enduring network</SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 gap-4">
            {THESIS.map((t, i) => (
              <motion.div key={i} {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-3">
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <t.icon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-mono text-sm font-semibold text-foreground">{t.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{t.body}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why now */}
      <section className="py-20 md:py-28 border-t border-border/50">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-10">
            <SectionLabel>Why Now</SectionLabel>
            <SectionHeading>Demand is compounding faster than delivery capacity</SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {WHY_NOW.map((w, i) => (
              <motion.div key={i} {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-3">
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <w.icon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-mono text-sm font-semibold text-foreground">{w.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{w.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Africa */}
      <section className="py-20 md:py-28 border-t border-border/50">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-10">
            <SectionLabel>Why Africa</SectionLabel>
            <SectionHeading>The continent building its digital backbone from the ground up</SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              Africa is entering its data center decade. Sovereign AI ambitions, cloud localisation
              and a young digital population are driving demand — but delivery capacity, verified
              specialists and energy-efficient design are the binding constraints. CAROT is built to
              relieve exactly those bottlenecks.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {AFRICA.map((a, i) => (
              <motion.div key={i} {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-3">
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <a.icon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-mono text-sm font-semibold text-foreground">{a.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{a.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Traction */}
      <section className="py-20 md:py-28 border-t border-border/50">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-10">
            <SectionLabel>Where We Are</SectionLabel>
            <SectionHeading>A real, working product — ready to scale</SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              CAROT is not a concept deck. The full workflow is built and functional on a secure,
              production-grade backend. What comes next is distribution and network liquidity.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {TRACTION.map((t, i) => (
              <motion.div key={i} {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-3">
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <t.icon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-mono text-sm font-semibold text-foreground">{t.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{t.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* The ask */}
      <section className="py-20 md:py-28 border-t border-border/50">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-10">
            <SectionLabel>The Roadmap</SectionLabel>
            <SectionHeading>A staged path, not a single leap</SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              We are raising a focused round now to prove marketplace liquidity in priority regions.
              The $100M horizon is the growth-stage milestone to scale globally once repeatable
              traction is established — a vision target, sequenced behind clear proof points.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 gap-4">
            {USE_OF_FUNDS.map((u, i) => (
              <motion.div key={i} {...staggerItem} className="flex items-start gap-4 bg-card/50 border border-border/50 rounded-lg p-6">
                <div className="text-lg font-mono font-bold text-gradient-primary min-w-[3rem]">{u.pct}</div>
                <div className="space-y-1">
                  <h3 className="font-mono text-sm font-semibold text-foreground">{u.label}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{u.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-24 md:py-32 border-t border-border/50">
        <div className="container max-w-3xl text-center">
          <motion.div {...fadeUp} className="space-y-6">
            <SectionLabel>Let's Talk</SectionLabel>
            <h2 className="text-2xl md:text-4xl font-mono font-bold text-foreground leading-tight tracking-tight">
              Back the network that{' '}
              <span className="text-gradient-primary">builds the AI era's infrastructure</span>
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
              See the working product, review the thesis, and explore where network effects compound.
              The best way to understand CAROT is to use it.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/marketplace')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Explore the platform <ArrowRight className="w-3.5 h-3.5" />
              </Button>
              <Button onClick={() => navigate('/about')} variant="outline" size="sm" className="font-mono text-xs h-10 px-6">
                Read the story
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-border py-6" />
    </div>
  );
};

export default Investors;
