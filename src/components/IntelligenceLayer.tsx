import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BrainCircuit, Globe2, AlertTriangle, Sprout, ShieldCheck, TrendingDown } from 'lucide-react';
import { computeMarketplaceIntelligence, type IntelProviderInput } from '@/lib/dc-marketplace';

interface IntelligenceLayerProps {
  providers: IntelProviderInput[];
}

const strengthStyle: Record<string, string> = {
  strong: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  developing: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  scarce: 'bg-destructive/15 text-destructive border-destructive/30',
};

export function IntelligenceLayer({ providers }: IntelligenceLayerProps) {
  const intel = useMemo(() => computeMarketplaceIntelligence(providers), [providers]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <BrainCircuit className="w-5 h-5" /> Data Center Intelligence Layer
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          TIVA doesn't just list providers — it interprets the market. Live signals on regional
          strength, supply coverage gaps, scarce skills and the emerging-supplier opportunity.
        </p>
      </div>

      {/* Headline signals */}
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

      {/* Region strength map */}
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
        {/* Scarce skills */}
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

        {/* Coverage gaps */}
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

      {/* Inclusive economy + trust */}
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
    </div>
  );
}
