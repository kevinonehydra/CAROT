import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Target, Layers, BarChart3, Zap, Clock, FileOutput, TrendingUp } from 'lucide-react';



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

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>About CARROTT — Critical Infrastructure Intelligence for Data Centers</title>
        <meta name="description" content="CARROTT is Critical Infrastructure Intelligence for data centers — plan builds and estimate cost, assess readiness against TIA-942 and Uptime Tier standards, and connect with ranked builders, specialists and operators worldwide." />
        <link rel="canonical" href="https://ahware.io/about" />
        <meta property="og:title" content="About CARROTT — Critical Infrastructure Intelligence for Data Centers" />
        <meta property="og:description" content="Plan, benchmark and connect the people who build the world's data centers — Capability Intelligence that Assures Readiness, Ranks Opportunities and Routes Trusted Trade." />
        <meta property="og:url" content="https://ahware.io/about" />
      </Helmet>
      {/* Nav */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold tracking-wider text-foreground">CARROTT</span>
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
      <section className="relative overflow-hidden border-b border-border/30">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
        <div className="container relative py-20 md:py-32 max-w-4xl">
          <motion.div {...fadeUp} className="text-center space-y-6">
            <SectionLabel>Critical Infrastructure Intelligence</SectionLabel>
            <h1 className="text-3xl md:text-5xl font-mono font-bold text-foreground leading-[1.15] tracking-tight">
              Plan, Benchmark and Build{' '}
              <span className="text-gradient-primary">Data Centers.</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              CARROTT is the intelligence layer for data center infrastructure — model your
              build cost and readiness, benchmark against TIA-942 and Uptime Tier standards,
              and connect with the ranked builders, specialists and operators who deliver.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Get Started <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* The Problem */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>The Problem</SectionLabel>
            <SectionHeading>
              Building Data Centers Is Complex, Fragmented and Opaque.
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              Owners struggle to estimate real cost and readiness. Builders and specialists are
              scattered and hard to compare. Compliance standards are dense. The intelligence
              needed to make confident decisions is spread across spreadsheets, inboxes and heads.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: 'Cost & Readiness Are Guesswork',
                desc: 'Without reliable benchmarks, teams under- or over-scope builds, misjudge CAPEX, and discover risks far too late.',
              },
              {
                title: 'The Supply Side Is Fragmented',
                desc: 'Finding and vetting turnkey builders, specialists and operators across regions is slow, manual and full of blind spots.',
              },
              {
                title: 'Standards Are Complex to Track',
                desc: 'Uptime Tier Standards, TIA-942, and related frameworks impose detailed, interconnected requirements that are easy to miss.',
              },
              {
                title: 'No Single Source of Intelligence',
                desc: 'Capability, capacity, pricing and trust signals live everywhere except one place — so decisions get made with partial information.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-2"
              >
                <h3 className="font-mono text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* The Solution */}
      <section className="py-20 md:py-28 border-b border-border/30 bg-card/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>What CARROTT Does</SectionLabel>
            <SectionHeading>
              One Platform — Plan, Assess, Connect and Decide
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              CARROTT brings capability intelligence, readiness assessment and a global
              capability exchange into a single command center for data center infrastructure.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="space-y-3">
            {[
              { icon: BarChart3, text: 'Plan & cost your build — estimate CAPEX, rack counts and readiness against real $/MW benchmarks with the AI Site Advisor' },
              { icon: Target, text: 'Assess facilities against Uptime Tier Standards, TIA-942 and applicable compliance frameworks, with gaps flagged automatically' },
              { icon: Layers, text: 'Explore a live 3D capability exchange of ranked turnkey builders, specialists and operators across every continent' },
              { icon: FileOutput, text: 'Route trusted trade — invite-only RFPs, trust tiers, verification badges and reputation to connect with the right partners' },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="flex items-start gap-4 bg-background/60 border border-border/40 rounded-lg p-5"
              >
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Speed */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Confidence</SectionLabel>
            <SectionHeading>
              Better Decisions. Lower Risk. Faster Builds.
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              From first cost estimate to selecting a builder, CARROTT replaces guesswork with
              benchmarked intelligence — so every decision moves your project forward with confidence.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: Clock,
                title: 'De-Risk Early',
                desc: 'Model cost, capacity and readiness up front so scope and CAPEX are grounded in real $/MW benchmarks — not guesswork.',
              },
              {
                icon: FileOutput,
                title: 'Find the Right Partners',
                desc: 'Compare ranked builders and specialists by capability, capacity and trust tier instead of chasing scattered referrals.',
              },
              {
                icon: TrendingUp,
                title: 'Move Faster with Trust',
                desc: 'Verification badges, reviews and invite-only RFPs route trusted trade, so engagements start on solid ground.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="bg-card/50 border border-border/50 rounded-lg p-6 space-y-3"
              >
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <item.icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-mono text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28 border-b border-border/30 bg-card/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Your Workflow</SectionLabel>
            <SectionHeading>
              PO Received → Evidence Collected → Report Delivered
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Set Up the Engagement', desc: 'Create a new audit workspace from your PO details — facility name, tier target, scope. The framework loads automatically.' },
              { step: '02', title: 'Capture Evidence on Site', desc: 'Upload documents, photos, specifications, and design records into a structured workspace as you work through the facility.' },
              { step: '03', title: 'Map Against Standards', desc: 'Your evidence is evaluated against Uptime Tier Standards and TIA-942 requirements. Gaps and risks are flagged automatically.' },
              { step: '04', title: 'Generate & Deliver', desc: 'Produce a structured, audit-ready report from your captured evidence and submit to your client.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="bg-background/60 border border-border/40 rounded-lg p-5 space-y-3"
              >
                <span className="text-[10px] font-mono font-bold text-primary tracking-widest">{item.step}</span>
                <h3 className="font-mono text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Value */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>The Result</SectionLabel>
            <SectionHeading>
              Better Audits. Faster Delivery. More Revenue.
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Zap, title: 'Faster Turnaround', desc: 'Compress the time from site visit to delivered report. Spend your time on assessment, not administration.' },
              { icon: CheckCircle2, title: 'Consistent Quality', desc: 'Every engagement follows the same structured methodology. No more variance between auditors or between projects.' },
              { icon: BarChart3, title: 'Fewer Surprises', desc: 'Catch compliance gaps before your client\u2019s formal certification assessment \u2014 not during it.' },
              { icon: TrendingUp, title: 'Scale Your Practice', desc: 'Deliver more audits with the same team. Each engagement takes less time, so you can take on more work.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="flex items-start gap-4 bg-card/50 border border-border/50 rounded-lg p-6"
              >
                <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-mono text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-24 md:py-32">
        <div className="container max-w-3xl text-center">
          <motion.div {...fadeUp} className="space-y-6">
            <SectionLabel>Get Started</SectionLabel>
            <h2 className="text-2xl md:text-4xl font-mono font-bold text-foreground leading-tight tracking-tight">
              The Tool That Makes Your{' '}
              <span className="text-gradient-primary">Audit Practice Faster</span>
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
              You already know how to audit a data centre. CARROTT gives you the structure to
              do it faster, more consistently, and at scale — so you can take on more
              engagements and deliver better results.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Start Your Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6" />
    </div>
  );
};

export default About;
