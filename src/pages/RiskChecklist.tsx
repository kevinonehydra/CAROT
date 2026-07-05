import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';

const SECTIONS = [
  {
    title: '1. Power & electrical resilience',
    items: [
      'Confirm N, N+1 or 2N redundancy for UPS and generators against your target Uptime Tier.',
      'Verify fuel autonomy (minimum 12 hours on-site, with a contracted resupply SLA).',
      'Test automatic transfer switches and generator start times under load.',
      'Map single points of failure across switchgear, PDUs and distribution paths.',
    ],
  },
  {
    title: '2. Cooling & environmental controls',
    items: [
      'Document design cooling capacity vs. current and projected IT load.',
      'Confirm redundant CRAC/CRAH units and independent cooling loops (TIA-942 rated).',
      'Validate hot/cold aisle containment and temperature/humidity monitoring.',
      'Check chilled-water or refrigerant resilience against a single-component failure.',
    ],
  },
  {
    title: '3. Physical security & site',
    items: [
      'Review multi-layer access control, mantraps and CCTV coverage.',
      'Assess site risks: flood zones, seismic activity, proximity hazards.',
      'Confirm fire detection (VESDA) and suppression systems are tested and certified.',
      'Verify structural ratings and standby lighting per TIA-942.',
    ],
  },
  {
    title: '4. Connectivity & network',
    items: [
      'Confirm diverse, redundant carrier entry points with no shared conduit.',
      'Document meet-me rooms and cross-connect resilience.',
      'Validate DCIM and network monitoring coverage.',
    ],
  },
  {
    title: '5. Operations, compliance & documentation',
    items: [
      'Maintain current runbooks, MOPs, EOPs and SOPs.',
      'Confirm certifications: TIA-942, Uptime Institute Tier, ISO 27001, ISO 22301.',
      'Schedule and log preventive maintenance for all critical systems.',
      'Run and document regular DR and business-continuity drills.',
    ],
  },
];

const RiskChecklist = () => {
  const navigate = useNavigate();
  const url = 'https://ahware.io/blog/data-center-risk-management-checklist';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Data Center Risk Management Checklist (TIA-942 &amp; Uptime)</title>
        <meta name="description" content="A pre-audit data center risk management checklist covering power, cooling, security, connectivity and compliance against TIA-942 and Uptime Tier standards." />
        <link rel="canonical" href={url} />
        <meta property="og:title" content="Data Center Risk Management Checklist" />
        <meta property="og:description" content="A structured pre-audit checklist for data center risk management across TIA-942 and Uptime Tier standards." />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: 'Data Center Risk Management Checklist',
            description: 'A pre-audit data center risk management checklist across TIA-942 and Uptime Tier standards.',
            author: { '@type': 'Organization', name: 'CAROT' },
            mainEntityOfPage: url,
          })}
        </script>
      </Helmet>

      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <Logo variant="icon" className="h-6 w-auto" />
            <span className="text-xs font-mono font-semibold tracking-wider text-foreground">CAROT</span>
          </button>
          <Button onClick={() => navigate('/auth')} size="sm" className="font-mono text-[11px] h-8">
            Get Started
          </Button>
        </div>
      </header>

      <article className="container max-w-3xl py-16 md:py-24">
        <span className="inline-block text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary mb-4">
          Guide
        </span>
        <h1 className="text-3xl md:text-4xl font-mono font-bold leading-tight tracking-tight mb-4">
          The data center risk management checklist
        </h1>
        <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-10">
          Use this pre-audit checklist to structure your data center risk assessment before a formal
          audit. It maps the intersection of TIA-942 and Uptime Institute Tier standards with
          practical risk management — so you enter your audit prepared, not exposed.
        </p>

        <div className="space-y-8">
          {SECTIONS.map((s) => (
            <section key={s.title} className="bg-card/50 border border-border/50 rounded-lg p-6">
              <h2 className="font-mono text-base font-semibold mb-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> {s.title}
              </h2>
              <ul className="space-y-3">
                {s.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-12 bg-card/50 border border-border/50 rounded-lg p-8 text-center space-y-4">
          <h2 className="font-mono text-lg font-semibold">Run this checklist as a full audit</h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
            CAROT turns this checklist into an AI-assisted audit against TIA-942 and Uptime Tier
            standards — with evidence capture, scoring and remediation guidance.
          </p>
          <Button onClick={() => navigate('/auth')} size="sm" className="gap-2 font-mono text-xs h-10 px-6 mx-auto">
            Start your audit <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </article>

      <footer className="border-t border-border py-6" />
    </div>
  );
};

export default RiskChecklist;
