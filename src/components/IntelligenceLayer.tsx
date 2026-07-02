import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  BrainCircuit,
  Globe2,
  AlertTriangle,
  Sprout,
  ShieldCheck,
  TrendingDown,
  Building2,
  MapPin,
  ClipboardCheck,
  Wrench,
  Clock,
  HardHat,
} from 'lucide-react';
import {
  computeMarketplaceIntelligence,
  computeBuildIntelligence,
  SITE_INTELLIGENCE_DIMENSIONS,
  OPERATIONS_INTELLIGENCE_DIMENSIONS,
  type IntelProviderInput,
  type BuildRoleSupplyLevel,
} from '@/lib/dc-marketplace';

interface IntelligenceLayerProps {
  providers: IntelProviderInput[];
}

const strengthStyle: Record<string, string> = {
  strong: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  developing: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  scarce: 'bg-destructive/15 text-destructive border-destructive/30',
};

const supplyStyle: Record<BuildRoleSupplyLevel, string> = {
  strong: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  covered: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  scarce: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  unsupplied: 'bg-destructive/15 text-destructive border-destructive/30',
};

const complexityStyle: Record<string, string> = {
  low: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  moderate: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  high: 'bg-destructive/15 text-destructive border-destructive/30',
};

// Interpretive frameworks CARROTT applies to audit readiness.
const AUDIT_DIMENSIONS = [
  { label: 'Readiness score', detail: 'Overall audit-readiness against TIA-942 / Uptime evidence requirements.' },
  { label: 'Certification gap map', detail: 'Which controls are missing for the target rating or tier.' },
  { label: 'Evidence completeness', detail: 'Share of required evidence captured, reviewed and approved.' },
  { label: 'Risk prioritisation', detail: 'Findings ranked by severity, likelihood and remediation effort.' },
  { label: 'Remediation roadmap', detail: 'Sequenced fixes mapped to verified specialists in the marketplace.' },
];

export function IntelligenceLayer({ providers }: IntelligenceLayerProps) {
  const intel = useMemo(() => computeMarketplaceIntelligence(providers), [providers]);
  const build = useMemo(() => computeBuildIntelligence(providers), [providers]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <BrainCircuit className="w-5 h-5" /> Data Center Intelligence Layer
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          CARROTT doesn't just list providers — it interprets the market. Five intelligence lenses:
          site, build, audit, marketplace and operations.
        </p>
      </div>

      <Tabs defaultValue="market" className="w-full">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="site" className="gap-2"><MapPin className="w-3.5 h-3.5" /> Site</TabsTrigger>
          <TabsTrigger value="build" className="gap-2"><HardHat className="w-3.5 h-3.5" /> Build</TabsTrigger>
          <TabsTrigger value="audit" className="gap-2"><ClipboardCheck className="w-3.5 h-3.5" /> Audit</TabsTrigger>
          <TabsTrigger value="market" className="gap-2"><Globe2 className="w-3.5 h-3.5" /> Marketplace</TabsTrigger>
          <TabsTrigger value="ops" className="gap-2"><Wrench className="w-3.5 h-3.5" /> Operations</TabsTrigger>
        </TabsList>

        {/* ---------------- Site Intelligence ---------------- */}
        <TabsContent value="site" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Site Intelligence frames the location risks that make or break a build — assessed before
            a single line is drawn.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {SITE_INTELLIGENCE_DIMENSIONS.map((d) => (
              <Card key={d.label}>
                <CardContent className="pt-4">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> {d.label}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{d.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ---------------- Build Intelligence ---------------- */}
        <TabsContent value="build" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold">{build.filledRoles}/{build.totalRoles}</div>
              <div className="text-xs text-muted-foreground">Disciplines supplied</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-primary">{build.readinessScore}%</div>
              <div className="text-xs text-muted-foreground">Supply readiness</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <Badge variant="outline" className={complexityStyle[build.procurementComplexity]}>
                {build.procurementComplexity}
              </Badge>
              <div className="text-xs text-muted-foreground mt-1">Procurement complexity</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-amber-600">{build.longLeadAtRisk.length}</div>
              <div className="text-xs text-muted-foreground">Long-lead items at risk</div>
            </CardContent></Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Discipline Supply
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {build.roles.map((r) => (
                <div key={r.key} className="flex items-center gap-3">
                  <div className="w-56 shrink-0 text-sm flex items-center gap-1.5">
                    {r.label}
                    {r.longLead && (
                      <Clock className="w-3 h-3 text-amber-600" aria-label="Long lead time" />
                    )}
                  </div>
                  <Progress value={Math.min(r.providerCount * 25, 100)} className="h-2 flex-1" />
                  <div className="w-32 shrink-0 flex items-center justify-end gap-2 text-xs text-muted-foreground">
                    <span>{r.providerCount}</span>
                    <Badge variant="outline" className={supplyStyle[r.level]}>{r.level}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {(build.unsupplied.length > 0 || build.longLeadAtRisk.length > 0) && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" /> Constructability Warnings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {build.longLeadAtRisk.map((l) => (
                  <div key={l} className="flex items-start gap-2 text-amber-600">
                    <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                    <span><strong>{l}</strong> is long-lead and thinly supplied — engage early.</span>
                  </div>
                ))}
                {build.unsupplied.map((l) => (
                  <div key={l} className="flex items-start gap-2 text-destructive">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span><strong>{l}</strong> has no registered provider — capability gap.</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ---------------- Audit Intelligence ---------------- */}
        <TabsContent value="audit" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Audit Intelligence turns inspection findings into a prioritised, remediation-ready
            picture — then routes each gap to verified specialists via the Audit Gaps tab.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {AUDIT_DIMENSIONS.map((d) => (
              <Card key={d.label}>
                <CardContent className="pt-4">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <ClipboardCheck className="w-3.5 h-3.5 text-primary" /> {d.label}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{d.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ---------------- Marketplace Intelligence ---------------- */}
        <TabsContent value="market" className="space-y-6 mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold">{intel.totalProviders}</div>
              <div className="text-xs text-muted-foreground">Mapped providers</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-emerald-600">{intel.verifiedShare}%</div>
              <div className="text-xs text-muted-foreground">Verified share</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-primary">{intel.emergingShare}%</div>
              <div className="text-xs text-muted-foreground">Emerging / local share</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-destructive">{intel.coverageGaps.length}</div>
              <div className="text-xs text-muted-foreground">Unsupplied disciplines</div>
            </CardContent></Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Globe2 className="w-4 h-4" /> Regional Strength Map
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {intel.regionStrength.map((r) => (
                <div key={r.continent} className="flex items-center gap-3">
                  <div className="w-32 shrink-0 text-sm">{r.continent}</div>
                  <Progress value={Math.min(r.providerCount * 12, 100)} className="h-2 flex-1" />
                  <div className="w-44 shrink-0 flex items-center justify-end gap-2 text-xs text-muted-foreground">
                    <span>{r.providerCount} providers · avg {r.avgScore}</span>
                    <Badge variant="outline" className={strengthStyle[r.strength]}>{r.strength}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-amber-600" /> Scarce Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                {intel.scarceSkills.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No critically scarce skills detected.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {intel.scarceSkills.slice(0, 24).map((s) => (
                      <Badge key={s.capability} variant="secondary" className="text-[11px]">
                        {s.capability} · {s.providerCount}
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-3">
                  Disciplines with only 1–2 registered providers — high procurement risk and prime
                  opportunities for emerging suppliers.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" /> Supply Coverage Gaps
                </CardTitle>
              </CardHeader>
              <CardContent>
                {intel.coverageGaps.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Every discipline has at least one provider. 🎉</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {intel.coverageGaps.slice(0, 30).map((c) => (
                      <Badge key={c} variant="outline" className="text-[11px] border-destructive/30 text-destructive">
                        {c}
                      </Badge>
                    ))}
                    {intel.coverageGaps.length > 30 && (
                      <span className="text-xs text-muted-foreground">+{intel.coverageGaps.length - 30} more</span>
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-3">
                  Disciplines with zero registered providers — capability-building targets for the network.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card><CardContent className="pt-5 flex items-center gap-3">
              <Sprout className="w-6 h-6 text-primary shrink-0" />
              <div>
                <div className="text-sm font-medium">{intel.emergingSuppliers} emerging / local suppliers</div>
                <div className="text-xs text-muted-foreground">
                  {intel.emergingShare}% of the network — discoverable specialists normally invisible to large procurement.
                </div>
              </div>
            </CardContent></Card>
            <Card><CardContent className="pt-5 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <div className="text-sm font-medium">{intel.verifiedShare}% verified</div>
                <div className="text-xs text-muted-foreground">
                  Trust layer: the share of providers with confirmed verification badges.
                </div>
              </div>
            </CardContent></Card>
          </div>
        </TabsContent>

        {/* ---------------- Operations Intelligence ---------------- */}
        <TabsContent value="ops" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Operations Intelligence tracks the health of a live facility — the leading indicators of
            availability, efficiency and compliance drift.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {OPERATIONS_INTELLIGENCE_DIMENSIONS.map((d) => (
              <Card key={d.label}>
                <CardContent className="pt-4">
                  <div className="text-sm font-medium flex items-center gap-2">
                    <Wrench className="w-3.5 h-3.5 text-primary" /> {d.label}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{d.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
