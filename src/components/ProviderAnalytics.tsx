import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart3, Trophy, Star, TrendingUp, Lightbulb, Building2 } from 'lucide-react';
import { computeProviderScore, type ProviderScoreInput } from '@/lib/dc-marketplace';

// ---------------------------------------------------------------------------
// Part 18 — Provider Analytics
// A private dashboard where a provider owner sees how their passport performs:
// global / category / continental rank, score breakdown, review stats, and
// concrete actions to climb the rankings. Computed entirely from the network
// data already loaded — no extra backend calls.
// ---------------------------------------------------------------------------

interface AnalyticsProvider extends ProviderScoreInput {
  id: string;
  created_by: string;
  company_name: string;
  provider_type: string;
  continent: string;
  specialist_category?: string | null;
  score: number;
  is_leader?: boolean;
  avg_rating?: number | null;
  review_count?: number | null;
  verification_badges?: string[] | null;
}

interface Props {
  providers: AnalyticsProvider[];
  userId?: string;
}

function rankWithin(list: AnalyticsProvider[], id: string) {
  const sorted = [...list].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const idx = sorted.findIndex((p) => p.id === id);
  return { rank: idx + 1, total: sorted.length };
}

const SCORE_LABELS: Record<string, { label: string; max: number }> = {
  verifiedExperience: { label: 'Verified experience', max: 30 },
  standards: { label: 'Standards familiarity', max: 20 },
  regional: { label: 'Regional reach', max: 15 },
  documentation: { label: 'Documentation & evidence', max: 15 },
  safetyCompliance: { label: 'Safety & compliance', max: 10 },
  responseQuality: { label: 'Verification depth', max: 10 },
};

function recommendations(p: AnalyticsProvider): string[] {
  const b = computeProviderScore(p);
  const recs: string[] = [];
  if (b.standards < 20) recs.push('Add more standards you work to (TIA-942, Uptime, ISO) to lift your standards score.');
  if (b.regional < 15) recs.push('List every region you can serve to widen your geographic reach.');
  if (b.documentation < 12) recs.push('Upload more evidence types and write a fuller company description (120+ characters).');
  if (b.safetyCompliance < 10) recs.push('Get your Safety File and Insurance verified in the Verification centre.');
  if ((p.verification_badges ?? []).length < 4) recs.push('Request more verification badges to build buyer trust.');
  if (!p.review_count) recs.push('Ask past clients to leave a proof-based review to start building reputation.');
  if (recs.length === 0) recs.push('Your passport is strong — keep evidence and reviews fresh to defend your rank.');
  return recs;
}

export default function ProviderAnalytics({ providers, userId }: Props) {
  const mine = useMemo(
    () => providers.filter((p) => userId && p.created_by === userId),
    [providers, userId],
  );

  if (!userId) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground font-mono">
          Sign in to view your provider analytics.
        </CardContent>
      </Card>
    );
  }

  if (mine.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground font-mono">
          <Building2 className="w-6 h-6 mx-auto mb-3 opacity-50" />
          You haven’t listed a company yet. Add one in “List Your Company” to unlock analytics
          showing your ranking, score breakdown and how to climb the leaderboard.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-primary" />
        <h2 className="font-mono text-sm font-semibold">My Provider Analytics</h2>
      </div>

      {mine.map((p) => {
        const breakdown = computeProviderScore(p);
        const global = rankWithin(providers, p.id);
        const byType = rankWithin(providers.filter((x) => x.provider_type === p.provider_type), p.id);
        const byContinent = rankWithin(
          providers.filter((x) => x.continent === p.continent && x.provider_type === p.provider_type),
          p.id,
        );
        const recs = recommendations(p);

        return (
          <Card key={p.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-mono text-base">
                {p.company_name}
                {p.is_leader && (
                  <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400">
                    <Trophy className="w-2.5 h-2.5 mr-1" />Leader
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Rank cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Global rank', value: global, icon: Trophy },
                  { label: `${p.provider_type} rank`, value: byType, icon: TrendingUp },
                  { label: `In ${p.continent}`, value: byContinent, icon: Building2 },
                ].map((r) => (
                  <div key={r.label} className="rounded-lg border p-3">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground font-mono">
                      <r.icon className="w-3 h-3" />{r.label}
                    </div>
                    <div className="mt-1 font-mono text-lg font-semibold">
                      #{r.value.rank}
                      <span className="text-xs text-muted-foreground"> / {r.value.total}</span>
                    </div>
                  </div>
                ))}
                <div className="rounded-lg border p-3">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground font-mono">
                    <Star className="w-3 h-3" />Reviews
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold">
                    {p.avg_rating ? p.avg_rating.toFixed(1) : '—'}
                    <span className="text-xs text-muted-foreground"> ({p.review_count ?? 0})</span>
                  </div>
                </div>
              </div>

              {/* Score breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold">Capability score</span>
                  <span className="font-mono text-xs text-muted-foreground">{breakdown.total} / 100</span>
                </div>
                {Object.entries(SCORE_LABELS).map(([key, meta]) => {
                  const val = (breakdown as unknown as Record<string, number>)[key] ?? 0;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-muted-foreground">
                        <span>{meta.label}</span>
                        <span>{val} / {meta.max}</span>
                      </div>
                      <Progress value={(val / meta.max) * 100} className="h-1.5" />
                    </div>
                  );
                })}
              </div>

              {/* Recommendations */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                  <Lightbulb className="w-3.5 h-3.5 text-primary" />How to climb the rankings
                </div>
                <ul className="space-y-1.5">
                  {recs.map((r, i) => (
                    <li key={i} className="text-[11px] font-mono text-muted-foreground flex gap-2">
                      <span className="text-primary">→</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
