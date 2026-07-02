import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  GraduationCap, Loader2, Trophy, Target, BookOpen, Award, CheckCircle2, RotateCcw,
} from 'lucide-react';
import {
  LEARNING_PATHWAYS, LEARNING_LEVELS, pathwayProgressPercent,
  type LearningPathway,
} from '@/lib/dc-marketplace';

interface ProgressRow {
  id: string;
  user_id: string;
  pathway_id: string;
  completed_steps: number[];
  status: string;
}

export default function LearningPathways({ userId }: { userId?: string }) {
  const queryClient = useQueryClient();
  const [filterLevel, setFilterLevel] = useState('all');
  const [busyPathway, setBusyPathway] = useState<string | null>(null);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['dc_learning_progress', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_learning_progress')
        .select('*')
        .eq('user_id', userId);
      if (error) throw error;
      return (data ?? []) as ProgressRow[];
    },
  });

  const progressByPathway = useMemo(() => {
    const m = new Map<string, ProgressRow>();
    rows.forEach((r) => m.set(r.pathway_id, r));
    return m;
  }, [rows]);

  const onChanged = () => queryClient.invalidateQueries({ queryKey: ['dc_learning_progress', userId] });

  const visible = filterLevel === 'all'
    ? LEARNING_PATHWAYS
    : LEARNING_PATHWAYS.filter((p) => p.level === filterLevel);

  const enrolled = rows.length;
  const completed = rows.filter((r) => r.status === 'completed').length;

  const toggleStep = async (pathway: LearningPathway, index: number) => {
    if (!userId) { toast.error('Please sign in to track your learning'); return; }
    setBusyPathway(pathway.id);
    const existing = progressByPathway.get(pathway.id);
    const current = new Set(existing?.completed_steps ?? []);
    if (current.has(index)) current.delete(index); else current.add(index);
    const completedSteps = [...current].sort((a, b) => a - b);
    const status = completedSteps.length >= pathway.steps.length ? 'completed' : 'in_progress';

    const { error } = await supabase
      .from('dc_learning_progress')
      .upsert(
        { user_id: userId, pathway_id: pathway.id, completed_steps: completedSteps, status },
        { onConflict: 'user_id,pathway_id' },
      );
    setBusyPathway(null);
    if (error) { toast.error(error.message); return; }
    if (status === 'completed') toast.success(`Pathway complete: ${pathway.title} 🎓`);
    onChanged();
  };

  const resetPathway = async (pathway: LearningPathway) => {
    if (!userId) return;
    setBusyPathway(pathway.id);
    const { error } = await supabase
      .from('dc_learning_progress')
      .delete()
      .eq('user_id', userId)
      .eq('pathway_id', pathway.id);
    setBusyPathway(null);
    if (error) { toast.error(error.message); return; }
    onChanged();
  };

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <GraduationCap className="w-5 h-5 text-primary" /> CARROTT Academy — Learning & Certification Pathways
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Structured, role-based routes that build the competence the sector is short of.
                Track your progress toward each certification and grow into the talent marketplace.
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="gap-1"><BookOpen className="w-3 h-3" /> {enrolled} started</Badge>
              <Badge variant="secondary" className="gap-1"><Award className="w-3 h-3" /> {completed} completed</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4">
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All levels</SelectItem>
                {LEARNING_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {!userId && (
            <p className="text-sm text-muted-foreground mb-4">
              Sign in to save your progress across devices. You can still browse every pathway below.
            </p>
          )}

          {isLoading && userId ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading your progress…
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visible.map((p) => (
                <PathwayCard
                  key={p.id}
                  pathway={p}
                  progress={progressByPathway.get(p.id)}
                  busy={busyPathway === p.id}
                  canTrack={!!userId}
                  onToggle={(i) => toggleStep(p, i)}
                  onReset={() => resetPathway(p)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PathwayCard({
  pathway, progress, busy, canTrack, onToggle, onReset,
}: {
  pathway: LearningPathway;
  progress?: ProgressRow;
  busy: boolean;
  canTrack: boolean;
  onToggle: (index: number) => void;
  onReset: () => void;
}) {
  const completed = progress?.completed_steps ?? [];
  const pct = pathwayProgressPercent(completed, pathway.steps.length);
  const done = progress?.status === 'completed';

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base leading-snug flex items-center gap-1.5">
              {pathway.title}
              {done && <CheckCircle2 className="w-4 h-4 text-primary" />}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{pathway.role}</p>
          </div>
          <Badge variant="outline" className="shrink-0">{pathway.level}</Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-2">{pathway.summary}</p>
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <Target className="w-3.5 h-3.5 text-primary" />
          <span><span className="font-medium text-foreground">Target:</span> {pathway.targetCertification}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Trophy className="w-3 h-3" /> {pct}% complete</span>
            <span>{completed.length}/{pathway.steps.length} steps</span>
          </div>
          <Progress value={pct} className="h-1.5" />
        </div>

        <div className="space-y-2">
          {pathway.steps.map((s, i) => {
            const isDone = completed.includes(i);
            return (
              <label
                key={i}
                className={`flex items-start gap-2 rounded-md border border-border p-2 text-sm transition-colors ${canTrack ? 'cursor-pointer hover:bg-accent' : 'cursor-default'} ${isDone ? 'opacity-70' : ''}`}
              >
                <Checkbox
                  checked={isDone}
                  disabled={!canTrack || busy}
                  onCheckedChange={() => onToggle(i)}
                  className="mt-0.5"
                />
                <span className="flex-1">
                  <span className={`font-medium ${isDone ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{s.title}</span>
                  <span className="block text-xs text-muted-foreground">{s.detail}</span>
                  {s.standards && s.standards.length > 0 && (
                    <span className="flex flex-wrap gap-1 mt-1">
                      {s.standards.map((st) => (
                        <Badge key={st} variant="secondary" className="text-[10px]">{st}</Badge>
                      ))}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        <div className="pt-1">
          <p className="text-xs font-medium text-foreground mb-1">You will be able to:</p>
          <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5">
            {pathway.outcomes.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </div>

        {canTrack && completed.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onReset} disabled={busy} className="gap-1 text-muted-foreground">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />} Reset progress
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
