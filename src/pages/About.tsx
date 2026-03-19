import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Target, Layers, BarChart3, Zap, Clock, FileOutput, TrendingUp } from 'lucide-react';
import { PageNarrator } from '@/components/PageNarrator';

const ABOUT_PAGE_TEXT = `For Data Centre Auditors. Get From PO to Delivered Report — Faster. You receive the purchase order, mobilise to site, collect evidence, and deliver an audit report. TIVA structures every step of that process so you spend less time on admin and more time on assessment. The Problem. You Know the Audit. The Process Around It Is What Slows You Down. The assessment itself isn't the bottleneck. It's everything around it — assembling evidence, structuring documentation, chasing compliance gaps, and manually compiling reports from scratch every time. Hours Lost to Document Assembly. Every engagement starts with blank templates, scattered evidence files, and manual formatting. The same setup work, repeated every time. Inconsistent Report Quality. When reports are built from scratch, quality varies between engagements — and between auditors on the same team. Standards Are Complex to Track. Uptime Tier Standards, TIA-942, and related frameworks impose detailed, interconnected requirements that are easy to miss under time pressure. Gaps Found Too Late. Without structured pre-audit validation, compliance gaps surface during formal assessments — causing rework, delays, and difficult conversations with clients. What TIVA Does. Your Audit Workflow — Structured, Accelerated, Consistent. TIVA gives you the structure to move from evidence collection to delivered report with speed and precision — every engagement, every time. Capture and organise evidence into a structured, auditable workspace as you work on site. Map your findings against Uptime Tier Standards, TIA-942, and applicable compliance frameworks automatically. Identify compliance gaps and missing documentation before your client discovers them. Generate consistent, audit-ready reports directly from your captured evidence — no more starting from blank documents. More Audits. Same Team. Less Overhead. The biggest constraint on your practice isn't finding clients — it's the time each engagement takes from PO to delivered report. TIVA compresses that timeline. Cut Preparation Time. Pre-built audit frameworks and standards-mapped templates replace weeks of manual document assembly. Accelerate Report Delivery. Generate structured reports directly from captured evidence. Stop rebuilding deliverables from scratch on every engagement. Take On More Work. When each audit takes less time, you can deliver more engagements without adding headcount or burning out your team.`;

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
            <SectionLabel>For Data Centre Auditors</SectionLabel>
            <h1 className="text-3xl md:text-5xl font-mono font-bold text-foreground leading-[1.15] tracking-tight">
              Get From PO to{' '}
              <span className="text-gradient-primary">Delivered Report — Faster</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              You receive the purchase order, mobilise to site, collect evidence, and deliver
              an audit report. TIVA structures every step of that process so you spend less
              time on admin and more time on assessment.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Start Your Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="flex items-center justify-center pt-4">
              <PageNarrator text={ABOUT_PAGE_TEXT} />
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
              You Know the Audit. The Process Around It Is What Slows You Down.
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              The assessment itself isn't the bottleneck. It's everything around it — assembling
              evidence, structuring documentation, chasing compliance gaps, and manually compiling
              reports from scratch every time.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid md:grid-cols-2 gap-4">
            {[
              {
                title: 'Hours Lost to Document Assembly',
                desc: 'Every engagement starts with blank templates, scattered evidence files, and manual formatting. The same setup work, repeated every time.',
              },
              {
                title: 'Inconsistent Report Quality',
                desc: 'When reports are built from scratch, quality varies between engagements — and between auditors on the same team.',
              },
              {
                title: 'Standards Are Complex to Track',
                desc: 'Uptime Tier Standards, TIA-942, and related frameworks impose detailed, interconnected requirements that are easy to miss under time pressure.',
              },
              {
                title: 'Gaps Found Too Late',
                desc: 'Without structured pre-audit validation, compliance gaps surface during formal assessments — causing rework, delays, and difficult conversations with clients.',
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
            <SectionLabel>What TIVA Does</SectionLabel>
            <SectionHeading>
              Your Audit Workflow — Structured, Accelerated, Consistent
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              TIVA gives you the structure to move from evidence collection to delivered report
              with speed and precision — every engagement, every time.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="space-y-3">
            {[
              { icon: Layers, text: 'Capture and organise evidence into a structured, auditable workspace as you work on site' },
              { icon: Target, text: 'Map your findings against Uptime Tier Standards, TIA-942, and applicable compliance frameworks automatically' },
              { icon: BarChart3, text: 'Identify compliance gaps and missing documentation before your client discovers them' },
              { icon: FileOutput, text: 'Generate consistent, audit-ready reports directly from your captured evidence — no more starting from blank documents' },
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
            <SectionLabel>Speed</SectionLabel>
            <SectionHeading>
              More Audits. Same Team. Less Overhead.
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              The biggest constraint on your practice isn't finding clients — it's the time each
              engagement takes from PO to delivered report. TIVA compresses that timeline.
            </p>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: Clock,
                title: 'Cut Preparation Time',
                desc: 'Pre-built audit frameworks and standards-mapped templates replace weeks of manual document assembly.',
              },
              {
                icon: FileOutput,
                title: 'Accelerate Report Delivery',
                desc: 'Generate structured reports directly from captured evidence. Stop rebuilding deliverables from scratch on every engagement.',
              },
              {
                icon: TrendingUp,
                title: 'Take On More Work',
                desc: 'When each audit takes less time, you can deliver more engagements without adding headcount or burning out your team.',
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
              You already know how to audit a data centre. TIVA gives you the structure to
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
