import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe2, MapPin, Trophy, AlertTriangle } from 'lucide-react';
import { computeCapabilityMap, type IntelProviderInput, type CoverageLevel } from '@/lib/dc-marketplace';
import CapabilityGlobe from '@/components/CapabilityGlobe';

interface CapabilityMapProps {
  providers: IntelProviderInput[];
}

const levelStyle: Record<CoverageLevel, { cell: string; label: string }> = {
  none: { cell: 'bg-muted/40 text-muted-foreground/50 border-border', label: '—' },
  thin: { cell: 'bg-amber-500/15 text-amber-600 border-amber-500/30', label: 'Thin' },
  moderate: { cell: 'bg-sky-500/15 text-sky-600 border-sky-500/30', label: 'Mod' },
  strong: { cell: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30', label: 'Strong' },
};

export function CapabilityMap({ providers }: CapabilityMapProps) {
  const map = useMemo(() => computeCapabilityMap(providers), [providers]);
  const families = map.regions[0]?.families.map((f) => f.family) ?? [];
  const [activeRegion, setActiveRegion] = useState<string | null>(map.bestRegion);

  const selected = map.regions.find((r) => r.continent === activeRegion) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Globe2 className="w-5 h-5" /> Global Data Center Capability Map
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          A live region × MEP-family heat map of the marketplace. See where each family of
          capability is strong, thin or absent across continents — and which scopes have no supply
          anywhere on Earth.
        </p>
      </div>

      {/* Headline */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4">
          <div className="text-2xl font-semibold">{map.totalProviders}</div>
          <div className="text-xs text-muted-foreground">Mapped providers</div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="text-2xl font-semibold text-emerald-600">{map.bestRegion ?? '—'}</div>
          <div className="text-xs text-muted-foreground">Strongest region</div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="text-2xl font-semibold text-primary">{families.length}</div>
          <div className="text-xs text-muted-foreground">Capability families</div>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <div className="text-2xl font-semibold text-destructive">{map.globalGaps.length}</div>
          <div className="text-xs text-muted-foreground">Worldwide gaps</div>
        </CardContent></Card>
      </div>

      {/* Coverage globe */}
      <CapabilityGlobe
        regions={map.regions.map((r) => ({
          continent: r.continent,
          coverageScore: r.coverageScore,
          providerCount: r.providerCount,
          topFamily: r.topFamily,
        }))}
        selected={activeRegion}
        onSelect={setActiveRegion}
      />

      {/* Heat-map matrix */}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Region × Capability-family coverage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="text-left p-2 font-medium text-muted-foreground sticky left-0 bg-card">
                    Capability family
                  </th>
                  {map.regions.map((r) => (
                    <th key={r.continent} className="p-2 font-medium text-center whitespace-nowrap">
                      <button
                        onClick={() => setActiveRegion(r.continent)}
                        className={`hover:text-primary transition-colors ${
                          activeRegion === r.continent ? 'text-primary font-semibold' : ''
                        }`}
                      >
                        {r.continent}
                        <span className="block text-[10px] text-muted-foreground font-normal">
                          {r.coverageScore}%
                        </span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {families.map((family) => (
                  <tr key={family} className="border-t border-border">
                    <td className="p-2 font-medium sticky left-0 bg-card whitespace-nowrap">
                      {family}
                    </td>
                    {map.regions.map((r) => {
                      const f = r.families.find((x) => x.family === family);
                      const lvl = f?.level ?? 'none';
                      return (
                        <td key={r.continent} className="p-1 text-center">
                          <div
                            className={`rounded-md border px-1.5 py-1 ${levelStyle[lvl].cell}`}
                            title={
                              f
                                ? `${f.providerCount} provider(s), ${f.itemsCovered}/${f.totalItems} disciplines`
                                : 'No data'
                            }
                          >
                            <div className="font-semibold">{levelStyle[lvl].label}</div>
                            {f && f.providerCount > 0 && (
                              <div className="text-[9px] opacity-80">{f.providerCount}</div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 mt-4 text-[11px] text-muted-foreground">
            {(['strong', 'moderate', 'thin', 'none'] as CoverageLevel[]).map((l) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded border ${levelStyle[l].cell}`} />
                {l === 'none' ? 'No supply' : levelStyle[l].label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Region detail */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="w-4 h-4" /> {selected ? selected.continent : 'Region'} breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {selected ? (
              <>
                <p className="text-xs text-muted-foreground">
                  {selected.providerCount} provider(s) · {selected.coveredFamilies}/
                  {selected.totalFamilies} families covered · top family{' '}
                  <span className="text-foreground font-medium">
                    {selected.topFamily ?? 'none'}
                  </span>
                </p>
                {selected.families
                  .slice()
                  .sort((a, b) => b.itemsCovered / b.totalItems - a.itemsCovered / a.totalItems)
                  .map((f) => (
                    <div key={f.family} className="flex items-center justify-between gap-2">
                      <span className="text-xs truncate">{f.family}</span>
                      <Badge variant="outline" className={`text-[10px] ${levelStyle[f.level].cell}`}>
                        {f.itemsCovered}/{f.totalItems} · {f.providerCount}p
                      </Badge>
                    </div>
                  ))}
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Select a region to see its breakdown.</p>
            )}
          </CardContent>
        </Card>

        {/* Worldwide gaps */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" /> Worldwide capability gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            {map.globalGaps.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Every capability family has at least one provider somewhere in the world.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {map.globalGaps.map((g) => (
                  <Badge key={g} variant="outline" className="text-[11px] border-destructive/30 text-destructive bg-destructive/10">
                    {g}
                  </Badge>
                ))}
              </div>
            )}
            <p className="text-[11px] text-muted-foreground mt-3">
              These families have zero registered supply on any continent — prime opportunities to
              post on the Opportunities board or recruit new partners.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default CapabilityMap;
