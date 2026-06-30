import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { notify } from '@/components/NotificationBell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Loader2, Sparkles, Megaphone, Trophy, ShieldCheck, BarChart3, Layers,
  AlertTriangle, ArrowRight, BellRing,
} from 'lucide-react';
import {
  computeInsightDigest,
  type DigestProvider,
  type DigestOpportunity,
  type Insight,
  type InsightSeverity,
  type InsightCategory,
} from '@/lib/dc-marketplace';

interface Props {
  providers: DigestProvider[];
  userId?: string;
  onNavigate?: (tab: string) => void;
}

const SEVERITY_STYLES: Record<InsightSeverity, { badge: string; label: string; accent: string }> = {
  critical: { badge: 'bg-destructive/15 text-destructive border-destructive/30', label: 'Critical', accent: 'border-l-destructive' },
  warning: { badge: 'bg-amber-500/15 text-amber-500 border-amber-500/30', label: 'Action', accent: 'border-l-amber-500' },
  opportunity: { badge: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30', label: 'Opportunity', accent: 'border-l-emerald-500' },
  info: { badge: 'bg-muted text-muted-foreground border-border', label: 'Insight', accent: 'border-l-border' },
};

const CATEGORY_ICON = {
  opportunity: Megaphone,
  reputation: Trophy,
  verification: ShieldCheck,
  market: BarChart3,
  supply: Layers,
} as const;

const ALERT_CATEGORIES: { key: InsightCategory; label: string; hint: string }[] = [
  { key: 'opportunity', label: 'Opportunity matches', hint: 'New open opportunities that fit you' },
  { key: 'reputation', label: 'Ranking & reviews', hint: 'Position changes and review prompts' },
  { key: 'verification', label: 'Verification', hint: 'Badge and verification reminders' },
  { key: 'supply', label: 'Supply signals', hint: 'Scarce skills and unsupplied roles' },
  { key: 'market', label: 'Market snapshots', hint: 'Weekly state-of-the-market roll-ups' },
];

export default function InsightsDigest({ providers, userId, onNavigate }: Props) {
  const queryClient = useQueryClient();
  const dispatchedRef = useRef(false);

  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ['dc_opportunities_digest'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_opportunities')
        .select('id, title, continent, disciplines, status, created_at');
      if (error) throw error;
      return (data ?? []).map((o): DigestOpportunity => ({
        id: o.id,
        title: o.title,
        continent: o.continent,
        capabilities_needed: o.disciplines ?? [],
        status: o.status,
        created_at: o.created_at,
      }));
    },
  });

  const { data: muted = [] } = useQuery({
    queryKey: ['dc_alert_preferences', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase
        .from('dc_alert_preferences')
        .select('muted_categories')
        .eq('user_id', userId!)
        .maybeSingle();
      return (data?.muted_categories ?? []) as string[];
    },
  });

  const digest = useMemo(
    () => computeInsightDigest({ userId, providers, opportunities }),
    [userId, providers, opportunities],
  );

  // Push the important, non-muted signals into the notification bell — once per
  // signal per user (deduped via dc_alert_log).
  useEffect(() => {
    if (!userId || isLoading || dispatchedRef.current) return;
    if (digest.insights.length === 0) return;
    dispatchedRef.current = true;

    (async () => {
      const candidates = digest.insights.filter(
        (i) => i.severity !== 'info' && !muted.includes(i.category),
      );
      if (candidates.length === 0) return;

      const { data: already } = await supabase
        .from('dc_alert_log')
        .select('signal_key')
        .eq('user_id', userId)
        .in('signal_key', candidates.map((c) => c.id));
      const sent = new Set((already ?? []).map((r) => r.signal_key));

      const fresh = candidates.filter((c) => !sent.has(c.id));
      if (fresh.length === 0) return;

      for (const insight of fresh) {
        await notify({
          userId,
          type: `digest_${insight.category}`,
          title: insight.title,
          message: insight.body,
          link: '/marketplace',
        });
      }
      await supabase
        .from('dc_alert_log')
        .insert(fresh.map((c) => ({ user_id: userId, signal_key: c.id })));
      queryClient.invalidateQueries({ queryKey: ['dc_notifications'] });
    })();
  }, [userId, isLoading, digest, muted, queryClient]);

  const toggleCategory = async (cat: InsightCategory, mute: boolean) => {
    if (!userId) return;
    const next = mute ? [...muted, cat] : muted.filter((c) => c !== cat);
    await supabase
      .from('dc_alert_preferences')
      .upsert({ user_id: userId, muted_categories: next }, { onConflict: 'user_id' });
    queryClient.invalidateQueries({ queryKey: ['dc_alert_preferences', userId] });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Reading the market…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="font-mono font-bold text-lg">Your intelligence digest</h2>
          <p className="text-sm text-muted-foreground">
            {digest.persona === 'provider'
              ? 'Personalised signals for your company plus the latest market movement.'
              : 'Supply, demand and market signals to guide your build.'}
            {' '}Updated live from the marketplace.
          </p>
        </div>
        {userId && (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 font-mono">
                <BellRing className="w-4 h-4" /> Alert preferences
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <p className="text-sm font-medium mb-1">Push to my notifications</p>
              <p className="text-xs text-muted-foreground mb-3">
                Important signals appear in your bell. Mute any category you don't want.
              </p>
              <div className="space-y-3">
                {ALERT_CATEGORIES.map((c) => {
                  const enabled = !muted.includes(c.key);
                  return (
                    <div key={c.key} className="flex items-center justify-between gap-3">
                      <div>
                        <Label className="text-sm">{c.label}</Label>
                        <p className="text-[11px] text-muted-foreground">{c.hint}</p>
                      </div>
                      <Switch
                        checked={enabled}
                        onCheckedChange={(on) => toggleCategory(c.key, !on)}
                      />
                    </div>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {digest.insights.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground font-mono">
            No signals yet — as the marketplace grows your personalised feed will fill in.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {digest.insights.map((insight, i) => (
            <InsightCard key={insight.id} insight={insight} index={i} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

function InsightCard({ insight, index, onNavigate }: { insight: Insight; index: number; onNavigate?: (tab: string) => void }) {
  const style = SEVERITY_STYLES[insight.severity];
  const Icon = CATEGORY_ICON[insight.category] ?? AlertTriangle;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
    >
      <Card className={`border-l-4 ${style.accent} h-full`}>
        <CardContent className="p-4 flex flex-col gap-3 h-full">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Icon className="w-4 h-4" />
              <span className="text-[11px] uppercase tracking-wide font-mono">{insight.category}</span>
            </div>
            <Badge variant="outline" className={`text-[10px] ${style.badge}`}>{style.label}</Badge>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-sm leading-snug">{insight.title}</p>
            <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">{insight.body}</p>
          </div>
          {insight.action && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-auto self-start h-8 px-2 text-xs text-primary hover:text-primary"
              onClick={() => onNavigate?.(insight.action!.tab)}
            >
              {insight.action.label} <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
