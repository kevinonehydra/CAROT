import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Loader2, Sparkles, Megaphone, Trophy, ShieldCheck, BarChart3, Layers,
  AlertTriangle, ArrowRight,
} from 'lucide-react';
import {
  computeInsightDigest,
  type DigestProvider,
  type DigestOpportunity,
  type Insight,
  type InsightSeverity,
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

export default function InsightsDigest({ providers, userId, onNavigate }: Props) {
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

  const digest = useMemo(
    () => computeInsightDigest({ userId, providers, opportunities }),
    [userId, providers, opportunities],
  );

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
        <div>
          <h2 className="font-mono font-bold text-lg">Your intelligence digest</h2>
          <p className="text-sm text-muted-foreground">
            {digest.persona === 'provider'
              ? 'Personalised signals for your company plus the latest market movement.'
              : 'Supply, demand and market signals to guide your build.'}
            {' '}Updated live from the marketplace.
          </p>
        </div>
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
