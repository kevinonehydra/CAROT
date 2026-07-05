import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Target, Layers, BarChart3, Zap, Clock, FileOutput, TrendingUp, Building2, Compass, Wrench, Snowflake, Cpu, Globe2, Truck, DollarSign, Package, Ship, Anchor, Boxes, Gavel } from 'lucide-react';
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

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>About CAROT — Critical Infrastructure Intelligence for Data Centers</title>
        <meta name="description" content="CAROT is Critical Infrastructure Intelligence for data centers — plan builds and estimate cost, assess readiness against TIA-942 and Uptime Tier standards, and connect with ranked builders, specialists and operators worldwide." />
        <link rel="canonical" href="https://ahware.io/about" />
        <meta property="og:title" content="About CAROT — Critical Infrastructure Intelligence for Data Centers" />
        <meta property="og:description" content="Plan, benchmark and connect the people who build the world's data centers — Capability Intelligence that Assures Readiness, Ranks Opportunities and Routes Trusted Trade." />
        <meta property="og:url" content="https://ahware.io/about" />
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
            <Button onClick={() => navigate('/investors')} variant="ghost" size="sm" className="font-mono text-[11px] h-8 text-muted-foreground">
              Investors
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
              CAROT is the intelligence layer for data center infrastructure — model your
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
            <SectionLabel>What CAROT Does</SectionLabel>
            <SectionHeading>
              One Platform — Plan, Assess, Connect and Decide
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              CAROT brings capability intelligence, readiness assessment and a global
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

      {/* Who It's For */}
      <section className="py-20 md:py-28 border-b border-border/30">
        <div className="container max-w-4xl">
          <motion.div {...fadeUp} className="mb-12">
            <SectionLabel>Who It's For</SectionLabel>
            <SectionHeading>
              Built for Everyone Who Plans, Builds and Powers Data Centers
            </SectionHeading>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              CAROT serves the whole value chain — from the person sketching their first facility
              on a napkin, to established operators expanding capacity, to the specialists who supply
              and install the components inside. Here is exactly what the tool does for each of them.
            </p>
          </motion.div>

          <motion.div {...staggerContainer} className="space-y-6">
            {/* Future owners */}
            <motion.div {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Compass className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-mono text-base font-semibold text-foreground">Future data center owners</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                If you are thinking about building but don't yet know what it costs or where to start,
                CAROT turns a rough idea into a costed, benchmarked plan in minutes. Enter your
                target IT load and the AI Site Advisor estimates rack counts, CAPEX ranges and a
                readiness score against real <span className="text-foreground">$10M–$15M per MW</span> benchmarks —
                so you walk into any boardroom or lender meeting with numbers you can defend.
              </p>
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                {[
                  { icon: DollarSign, title: 'Know the rough cost first', desc: 'Ballpark CAPEX before you spend a cent on consultants — grounded in per-MW benchmarks, not guesswork.' },
                  { icon: Compass, title: 'Plan by client type', desc: 'Site selection guidance based on the clients you want to attract — hyperscale, enterprise colo, AI/HPC or edge — because each demands different power, connectivity and land.' },
                ].map((x, i) => (
                  <div key={i} className="flex items-start gap-3 bg-background/60 border border-border/40 rounded-lg p-4">
                    <x.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-semibold text-foreground">{x.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                <p className="text-xs font-mono font-semibold text-primary">Cost doesn't scale in a straight line</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  A 2 MW facility is not simply twice the price of a 1 MW one. Cost diverges based on the
                  choices you make: <span className="text-foreground">cooling technology</span> alone can swing
                  CAPEX by 35% — direct-expansion air cooling is cheap to install but hungry at scale, while
                  chilled water, direct-to-chip and immersion cost far more up front but slash PUE and OPEX
                  for dense AI/HPC loads. <span className="text-foreground">Smart, instrumented equipment</span>
                  {' '}(intelligent PDUs, BMS-integrated CRAHs, sensor-rich switchgear) costs more than standard
                  analog gear, but pays back through efficiency, uptime and lower operating risk. CAROT models
                  these trade-offs so you see how each decision reshapes the total — before you commit.
                </p>
              </div>
            </motion.div>

            {/* Existing owners / operators */}
            <motion.div {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Building2 className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-mono text-base font-semibold text-foreground">Data center owners & operators</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Already running a facility? Benchmark it against Uptime Tier Standards and TIA-942, with
                gaps and risks flagged automatically. When you're ready to expand, publish your expansion
                specifications — scope-gated so only the specialists who can actually deliver your components
                see them — and choose exactly which turnkey builders you invite to bid through invite-only
                RFPs, trust tiers and verification badges.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { icon: Target, title: 'Benchmark & de-risk', desc: 'Measure readiness against Tier and TIA-942 standards; see gaps before they become expensive surprises.' },
                  { icon: Layers, title: 'Expand on your terms', desc: 'Post expansion specs, gate document access behind verification, and pick who you trade with.' },
                ].map((x, i) => (
                  <div key={i} className="flex items-start gap-3 bg-background/60 border border-border/40 rounded-lg p-4">
                    <x.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-semibold text-foreground">{x.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Turnkey builders */}
            <motion.div {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Wrench className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-mono text-base font-semibold text-foreground">Turnkey data center builders</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Build a verified capability passport — Tier III/IV project references, commissioning records,
                design personnel and evidence libraries — and get ranked on the global capability exchange.
                Owners find and compare you by capability, capacity and trust tier, so your track record does
                the selling. Invite-only RFPs mean the opportunities you see are ones you're actually qualified
                to win.
              </p>
            </motion.div>

            {/* Specialist suppliers */}
            <motion.div {...staggerItem} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Globe2 className="w-4.5 h-4.5 text-primary" />
                </div>
                <h3 className="font-mono text-base font-semibold text-foreground">Specialist suppliers & installers</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Whether you supply cooling, power distribution, busbar, fire suppression, structured cabling,
                fibre or any of the dozens of components inside a data center, listing on CAROT as a
                <strong> specialist supplier</strong> puts you in front of every builder and owner planning a project near you.
              </p>
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-primary" />
                  <p className="text-xs font-mono font-semibold text-primary">Proximity is your competitive edge</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Exposing your company to the global trade network makes you a favourite to be awarded work —
                  because buyers strongly prefer specialist suppliers close to the build. When you're local, the builder
                  avoids international shipping, import duties, long lead times and freight risk. That directly
                  lowers their total cost and de-risks their schedule, which makes your bid more attractive even
                  before price. Listing here turns your location into a decisive advantage instead of leaving it
                  invisible. The more complete and verified your passport, the higher you rank — and the more
                  jobs flow toward you.
                </p>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" />
                  <p className="text-xs font-mono font-semibold text-primary">Private equipment price lists — builders only</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  After you register, your profile gains a <strong>Developer section</strong> where you publish an
                  equipment price list — added by hand or imported straight from an external CSV file or URL. Each item
                  can carry an <strong>uploaded datasheet</strong> and an <strong>HS customs code</strong> (auto-suggested
                  from the item name). These prices and datasheets are visible <strong>only to turnkey data center
                  builders</strong>, never to operators or rival suppliers, so builders can construct accurate project
                  budgets from your live pricing. You also choose exactly <strong>which builders receive a discount</strong>
                  and by how much — each builder sees only the preferential pricing you grant them.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { icon: Snowflake, title: 'Every component, its own trade', desc: 'From cooling and power to cabling and fire — list precisely what you supply and install.' },
                  { icon: Package, title: 'Price lists from any source', desc: 'Import your catalogue from CSV or an external URL — visible only to turnkey builders.' },
                  { icon: Cpu, title: 'Ranked & discoverable', desc: 'Reviews, verification and reputation lift you up the rankings so the right buyers find you first.' },
                  { icon: Truck, title: 'Targeted discounts', desc: 'Grant preferential pricing to the specific turnkey builders you want to win work with.' },
                ].map((x, i) => (
                  <div key={i} className="flex items-start gap-3 bg-background/60 border border-border/40 rounded-lg p-4">
                    <x.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-semibold text-foreground">{x.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* Shipping & logistics exchange */}
      <section className="py-20 md:py-28 border-b border-border/30 bg-card/30">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div {...fadeUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Ship className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-mono font-bold text-foreground tracking-tight">Shipping & logistics exchange</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
              Getting equipment to site is often the hardest part of a build. CAROT gives freight and logistics
              agents their own universe inside the platform, and lets turnkey builders and specialist suppliers post
              exactly what they need to move — then either run a <strong>bid war</strong> or accept a <strong>listed
              price</strong>. Every shipment is placed on a chosen <strong>Incoterm (2020)</strong> so responsibility
              for cost, risk and duties is crystal clear from the start.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div {...fadeUp} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <Boxes className="w-5 h-5 text-primary" />
                <h3 className="font-mono text-base font-semibold text-foreground">For builders & suppliers</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Post cargo with origin, destination and ready date, then design your load two ways:
              </p>
              <div className="space-y-3">
                {[
                  { icon: Boxes, title: 'Live 3D container', desc: "Pick a 6 m or 12 m container and rotate it like the globe. In detailed mode it fills transparently as you enter real weights and dimensions, so you see the load before it ships." },
                  { icon: Package, title: 'Automatic HS codes', desc: 'As you load equipment, CAROT auto-pulls the Harmonised System customs code for each line — customs paperwork is pre-filled.' },
                  { icon: Gavel, title: 'Bid war or listed price', desc: 'Let agents compete and pick the winning quote, or list a fixed target price agents can accept as-is.' },
                  { icon: Anchor, title: 'Incoterm-driven', desc: 'Ship on EXW, FOB, CIF, DAP, DDP and the full Incoterms 2020 set — every party knows who carries the risk.' },
                ].map((x, i) => (
                  <div key={i} className="flex items-start gap-3 bg-background/60 border border-border/40 rounded-lg p-4">
                    <x.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-semibold text-foreground">{x.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="bg-card/50 border border-border/50 rounded-lg p-6 md:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-primary" />
                <h3 className="font-mono text-base font-semibold text-foreground">For shipping & logistics agents</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Register your company as a <strong>shipping / logistics agent</strong> and get your own space in the
                exchange. Browse the live shipments board, see the container, cargo and Incoterm for each job, and
                submit competitive quotes with your price and transit time.
              </p>
              <div className="space-y-3">
                {[
                  { icon: Anchor, title: 'Global shipments board', desc: 'Every open shipment posted by builders and suppliers, worldwide, in one place.' },
                  { icon: Gavel, title: 'Compete to win cargo', desc: 'Place and update quotes; the shipper sees the lowest bid and awards the job to the agent they choose.' },
                  { icon: Ship, title: 'Track your bids', desc: 'Follow every quote you place and see instantly when you win the work.' },
                ].map((x, i) => (
                  <div key={i} className="flex items-start gap-3 bg-background/60 border border-border/40 rounded-lg p-4">
                    <x.icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono font-semibold text-foreground">{x.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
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
              From first cost estimate to selecting a builder, CAROT replaces guesswork with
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
            <SectionLabel>How It Works</SectionLabel>
            <SectionHeading>
              Plan → Assess → Connect → Build
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Plan & Cost', desc: 'Enter your IT load and targets. CAROT estimates rack counts, CAPEX and readiness against real $/MW benchmarks.' },
              { step: '02', title: 'Assess Readiness', desc: 'Benchmark your facility or design against Uptime Tier Standards and TIA-942. Gaps and risks are flagged automatically.' },
              { step: '03', title: 'Explore the Exchange', desc: 'Browse a live 3D capability exchange of ranked builders, specialists and operators — filtered by capability and region.' },
              { step: '04', title: 'Route Trusted Trade', desc: 'Send invite-only RFPs, review trust tiers and verification, and connect with the partners best matched to your build.' },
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
              Clearer Plans. Stronger Partners. Smarter Infrastructure.
            </SectionHeading>
          </motion.div>
          <motion.div {...staggerContainer} className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: Zap, title: 'Faster from Idea to Build', desc: 'Move from concept to costed, benchmarked plan in minutes instead of weeks of scattered analysis.' },
              { icon: CheckCircle2, title: 'Standards-Backed Confidence', desc: 'Every plan and assessment is grounded in Uptime Tier Standards and TIA-942 — not opinion.' },
              { icon: BarChart3, title: 'Market Intelligence', desc: 'See supply, demand and capability across regions to make sourcing and expansion decisions with real data.' },
              { icon: TrendingUp, title: 'Trusted Connections', desc: 'Ranked, verified builders and specialists mean you build with partners you can actually trust.' },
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
              The Intelligence Layer for{' '}
              <span className="text-gradient-primary">Data Center Infrastructure</span>
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
              Whether you're planning a new build, benchmarking an existing facility, or looking
              for the right partners to deliver it — CAROT gives you the intelligence to
              decide, connect and build with confidence.
            </p>
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6">
                Get Started <ArrowRight className="w-3.5 h-3.5" />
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
