import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ClipboardCheck, ShieldAlert, Wrench, Inbox } from 'lucide-react';
import {
  deriveAuditGaps,
  matchGapProviders,
  summariseGapCoverage,
  type AuditGapSection,
  type GapProviderInput,
} from '@/lib/dc-marketplace';

interface AuditGapMatchProps {
  providers: GapProviderInput[];
}

interface DbAudit {
  id: string;
  dc_name?: string | null;
  project_number?: string | null;
  sections: unknown;
}

interface RawSubsection {
  id: string;
  title: string;
  type: string;
  content?: string;
}
interface RawSection {
  id: string;
  title: string;
  subsections?: RawSubsection[];
}

function toGapSections(sections: unknown): AuditGapSection[] {
  if (!Array.isArray(sections)) return [];
  return (sections as RawSection[]).map((s) => {
    const subs = s.subsections ?? [];
    const byType = (t: string) => subs.find((x) => x.type === t)?.content ?? '';
    return {
      id: s.id,
      title: s.title,
      riskText: byType('risk-assessment'),
      shortTermText: byType('short-term'),
      longTermText: byType('long-term'),
    };
  });
}

const severityStyle: Record<string, string> = {
  high: 'bg-destructive/15 text-destructive border-destructive/30',
  medium: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  low: 'bg-muted text-muted-foreground border-border',
};

export function AuditGapMatch({ providers }: AuditGapMatchProps) {
  const [selectedId, setSelectedId] = useState<string>('');

  const { data: audits = [], isLoading } = useQuery({
    queryKey: ['audits-for-gap-match'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audits')
        .select('id, dc_name, project_number, sections')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as DbAudit[];
    },
  });

  const selected = audits.find((a) => a.id === selectedId);

  const gaps = useMemo(
    () => (selected ? deriveAuditGaps(toGapSections(selected.sections)) : []),
    [selected],
  );
  const summary = useMemo(
    () => summariseGapCoverage(gaps, providers),
    [gaps, providers],
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5" /> Audit-to-Marketplace Gap Matching
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Turn your audit findings into a remediation shortlist. Pick an audit and CARROTT maps each
          open risk and recommendation to partners who can close it.
        </p>
      </div>

      <div className="max-w-md">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading your audits…
          </div>
        ) : audits.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Inbox className="w-4 h-4" /> No audits found. Complete an audit to use gap matching.
          </div>
        ) : (
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger>
              <SelectValue placeholder="Select an audit…" />
            </SelectTrigger>
            <SelectContent>
              {audits.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.dc_name || 'Untitled'} {a.project_number ? `· ${a.project_number}` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {selected && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold">{summary.totalGaps}</div>
              <div className="text-xs text-muted-foreground">Open gaps</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-destructive">{summary.highSeverity}</div>
              <div className="text-xs text-muted-foreground">High severity</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-emerald-600">{summary.coveredGaps}</div>
              <div className="text-xs text-muted-foreground">Partner coverage</div>
            </CardContent></Card>
            <Card><CardContent className="pt-4">
              <div className="text-2xl font-semibold text-amber-600">{summary.uncoveredGaps}</div>
              <div className="text-xs text-muted-foreground">No partner yet</div>
            </CardContent></Card>
          </div>

          {gaps.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No open risks or recommendations recorded in this audit — nothing to remediate. 🎉
            </p>
          ) : (
            <div className="space-y-4">
              {gaps.map((gap) => {
                const matches = matchGapProviders(gap, providers);
                return (
                  <Card key={gap.sectionId}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <ShieldAlert className="w-4 h-4 text-muted-foreground" />
                          {gap.title}
                        </CardTitle>
                        <Badge variant="outline" className={severityStyle[gap.severity]}>
                          {gap.severity.toUpperCase()}
                        </Badge>
                      </div>
                      {gap.summary && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{gap.summary}</p>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {gap.capabilities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {gap.capabilities.map((c) => (
                            <Badge key={c} variant="secondary" className="text-[11px]">{c}</Badge>
                          ))}
                        </div>
                      )}
                      {matches.length === 0 ? (
                        <p className="text-xs text-amber-600 flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5" />
                          No registered partner covers this scope yet — consider posting it on the Opportunities board.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-muted-foreground">Recommended partners</p>
                          {matches.map((m) => (
                            <div
                              key={m.provider.id}
                              className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-medium truncate">{m.provider.company_name}</div>
                                <div className="text-xs text-muted-foreground truncate">
                                  {[m.provider.country, m.provider.continent].filter(Boolean).join(' · ')}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-sm font-semibold text-emerald-600">{m.coverage}%</div>
                                <div className="text-[11px] text-muted-foreground">scope match</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
