import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Shield, Target, Users, Layers, BarChart3, Zap, Clock, FileOutput, TrendingUp } from 'lucide-react';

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
      {/* Nav */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <h1 className="text-xs font-mono font-semibold tracking-wider text-foreground">TIVA</h1>
            <span className="text-[9px] font-mono text-muted-foreground tracking-[0.15em] uppercase hidden sm:inline">
              Audit Platform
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
            <SectionLabel>About the Platform</SectionLabel>
            <h1 className="text-3xl md:text-5xl font-mono font-bold text-foreground leading-[1.15] tracking-tight">
              The Structured Approach to{' '}
              <span className="text-gradient-primary">Data Centre Audit Readiness</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              A certification readiness and audit acceleration platform that helps organisations
              prepare for Uptime Institute certification, achieve TIA-942 compliance, and deliver
              consistent, auditable results — at scale.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Request Access <ArrowRight className="w-3.5 h-3.5" />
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
              Data Centre Audits Are High-Stakes, High-Cost, and Highly Manual
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              The certification landscape for critical infrastructure is demanding. Yet the processes
              used to prepare for these audits remain largely unstructured.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: 'Prohibitive Cost',
                desc: 'A single Uptime Institute audit engagement can exceed R1 million. Failures or rework multiply that cost significantly.',
              },
              {
                title: 'Inconsistent Preparation',
                desc: 'Audit readiness is typically managed through spreadsheets, email threads, and tribal knowledge — resulting in gaps and missed requirements.',
              },
              {
                title: 'Complex Standards',
                desc: 'Uptime Tier Standards, TIA-942, and related frameworks impose detailed, interconnected requirements that are difficult to track manually.',
              },
              {
                title: 'Costly Rework',
                desc: 'Without structured pre-audit validation, teams discover compliance gaps during formal assessments — leading to delays, rework, and budget overruns.',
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
            <SectionLabel>The Solution</SectionLabel>
            <SectionHeading>
              Structured Audit Intelligence for Critical Infrastructure
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              TIVA provides a systematic platform that transforms how organisations prepare for,
              execute, and deliver data centre audits.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="space-y-3">
            {[
              { icon: Layers, text: 'Structures audit data and evidence into a consistent, auditable format' },
              { icon: Target, text: 'Maps infrastructure documentation against Uptime and TIA-942 compliance requirements' },
              { icon: Shield, text: 'Identifies compliance gaps before formal audit engagements begin' },
              { icon: BarChart3, text: 'Generates structured, audit-ready documentation and reporting outputs' },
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

      {/* Speed / Output Acceleration */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Speed</SectionLabel>
            <SectionHeading>
              From Evidence to Audit-Ready Output — Faster
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              The biggest bottleneck in audit delivery isn't the assessment itself — it's the weeks
              spent collecting evidence, structuring documentation, and manually compiling reports.
              TIVA compresses that timeline.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: Clock,
                title: 'Cut Preparation Time',
                desc: 'Structured templates and automated evidence mapping replace weeks of manual document assembly.',
              },
              {
                icon: FileOutput,
                title: 'Accelerate Report Delivery',
                desc: 'Generate consistent, audit-ready reports directly from captured evidence — no more starting from blank documents.',
              },
              {
                icon: TrendingUp,
                title: 'Deliver More Audits',
                desc: 'Remove the manual bottleneck so your team can take on more engagements without adding headcount.',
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

      {/* Who This Is For */}
      <section className="py-20 md:py-28 border-b border-border/30 bg-card/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Built For</SectionLabel>
            <SectionHeading>
              The Auditor's Operating System
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              TIVA is built for the person doing the work — the auditor, the engineer, the
              compliance lead who needs to move from evidence to deliverable with speed and
              precision.
            </p>
          </motion.div>

          {/* Primary user — auditor/engineer */}
          <motion.div {...fadeUp} className="mb-6">
            <div className="bg-primary/5 border-2 border-primary/20 rounded-lg p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-semibold tracking-[0.2em] uppercase text-primary">Primary User</span>
                  <h3 className="font-mono text-base font-bold text-foreground">Auditors & Engineers</h3>
                </div>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">
                You collect evidence, evaluate infrastructure, and produce deliverables under
                tight deadlines. TIVA gives you the structure to work faster — pre-built audit
                frameworks, standards-mapped templates, and automated report generation so you
                spend less time on formatting and more time on assessment.
              </p>
            </div>
          </motion.div>

          {/* Secondary audiences */}
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: Shield,
                title: 'DC Owners',
                label: 'Stakeholder',
                desc: 'Gain visibility into certification readiness across your facilities before engaging formal audit bodies.',
              },
              {
                icon: Users,
                title: 'Engineering Firms',
                label: 'Stakeholder',
                desc: 'Deliver more audits with consistent quality — scale your practice without proportionally scaling your team.',
              },
              {
                icon: Layers,
                title: 'Operators & Developers',
                label: 'Stakeholder',
                desc: 'Integrate compliance requirements from design through commissioning and into ongoing operations.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="bg-background/60 border border-border/40 rounded-lg p-5 space-y-3"
              >
                <span className="text-[9px] font-mono text-muted-foreground tracking-[0.15em] uppercase">{item.label}</span>
                <div className="flex items-center gap-2">
                  <item.icon className="w-4 h-4 text-primary" />
                  <h3 className="font-mono text-sm font-semibold text-foreground">{item.title}</h3>
                </div>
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
            <SectionLabel>How It Works</SectionLabel>
            <SectionHeading>
              From Evidence to Audit-Ready Output
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Upload Evidence', desc: 'Documents, images, specifications, and design records are captured in a structured workspace.' },
              { step: '02', title: 'Map to Standards', desc: 'Evidence is evaluated against Uptime Tier Standards, TIA-942, and applicable compliance frameworks.' },
              { step: '03', title: 'Identify Gaps', desc: 'The platform highlights compliance risks, missing documentation, and areas requiring remediation.' },
              { step: '04', title: 'Generate Outputs', desc: 'Structured, audit-ready reports and documentation are produced for submission or internal review.' },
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

      {/* Value / ROI */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Value</SectionLabel>
            <SectionHeading>
              Measurable Impact on Audit Delivery
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Zap, title: 'Reduced Preparation Time', desc: 'Structured workflows and automated evidence mapping cut preparation timelines significantly.' },
              { icon: CheckCircle2, title: 'Improved Consistency', desc: 'Every audit follows the same methodology, eliminating variance between teams and engagements.' },
              { icon: BarChart3, title: 'Lower Rework Costs', desc: 'Pre-audit gap identification prevents costly discoveries during formal certification assessments.' },
              { icon: Layers, title: 'Scalable Delivery', desc: 'Enables firms to deliver more audits with the same team by removing manual bottlenecks.' },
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

      {/* Differentiation */}
      <section className="py-20 md:py-28 border-b border-border/30 bg-card/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Differentiation</SectionLabel>
            <SectionHeading>
              Augmenting Expertise, Not Replacing It
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              TIVA is not a replacement for experienced auditors. It is the structured layer
              that makes their work more consistent, more scalable, and more defensible.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="space-y-3">
            {[
              'A system of record for audit intelligence — not a black box',
              'A repeatable, standards-based methodology that replaces ad-hoc workflows',
              'Purpose-built for data centre infrastructure, not adapted from generic compliance tools',
            ].map((item, i) => (
              <motion.div
                key={i}
                {...staggerItem}
                className="flex items-center gap-4 bg-background/60 border border-border/40 rounded-lg p-5"
              >
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <p className="text-sm text-foreground/90 leading-relaxed">{item}</p>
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
              The Operating Layer for Modern Data Centre{' '}
              <span className="text-gradient-primary">Audit and Certification Readiness</span>
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
              Whether you are preparing a single facility for Uptime certification or scaling
              audit delivery across a portfolio — TIVA provides the structure to get it done right.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Request Access <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6">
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
    </div>
  );
};

export default About;
