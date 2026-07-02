import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Star, Loader2, MessageSquareQuote, Trash2, Pencil, Link2, Award } from 'lucide-react';
import { notify } from '@/components/NotificationBell';

interface ProviderLite {
  id: string;
  company_name: string;
  created_by?: string;
  avg_rating?: number | null;
  review_count?: number | null;
}

interface OpportunityLite {
  id: string;
  title: string;
}

interface Review {
  id: string;
  provider_id: string;
  reviewer_id: string;
  reviewer_name: string | null;
  rating: number;
  quality_rating: number | null;
  communication_rating: number | null;
  timeliness_rating: number | null;
  title: string | null;
  comment: string | null;
  opportunity_id: string | null;
  evidence_link: string | null;
  created_at: string;
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}
        />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange(i)} className="p-0.5">
          <Star
            width={22}
            height={22}
            className={i <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40 hover:text-amber-300'}
          />
        </button>
      ))}
    </span>
  );
}

export default function ReviewsCenter({
  providers,
  userId,
}: {
  providers: ProviderLite[];
  userId?: string;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    rating: 0,
    quality_rating: 0,
    communication_rating: 0,
    timeliness_rating: 0,
    title: '',
    comment: '',
    opportunity_id: '',
    evidence_link: '',
  });

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['dc_provider_reviews'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_provider_reviews')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Review[];
    },
  });

  const { data: opportunities = [] } = useQuery({
    queryKey: ['dc_opportunities_lite'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_opportunities')
        .select('id,title')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as OpportunityLite[];
    },
  });

  const rankedProviders = useMemo(
    () =>
      [...providers].sort(
        (a, b) =>
          (b.avg_rating ?? 0) - (a.avg_rating ?? 0) ||
          (b.review_count ?? 0) - (a.review_count ?? 0),
      ),
    [providers],
  );

  const reviewsByProvider = useMemo(() => {
    const map: Record<string, Review[]> = {};
    for (const r of reviews) {
      (map[r.provider_id] ??= []).push(r);
    }
    return map;
  }, [reviews]);

  function resetForm() {
    setForm({
      rating: 0, quality_rating: 0, communication_rating: 0, timeliness_rating: 0,
      title: '', comment: '', opportunity_id: '', evidence_link: '',
    });
    setEditingId(null);
    setSelectedProvider('');
  }

  function startEdit(r: Review) {
    setSelectedProvider(r.provider_id);
    setEditingId(r.id);
    setForm({
      rating: r.rating,
      quality_rating: r.quality_rating ?? 0,
      communication_rating: r.communication_rating ?? 0,
      timeliness_rating: r.timeliness_rating ?? 0,
      title: r.title ?? '',
      comment: r.comment ?? '',
      opportunity_id: r.opportunity_id ?? '',
      evidence_link: r.evidence_link ?? '',
    });
    setOpen(true);
  }

  async function submit() {
    if (!userId) { toast.error('Please sign in to leave a review'); return; }
    if (!selectedProvider) { toast.error('Select a provider'); return; }
    if (!form.rating) { toast.error('Give an overall star rating'); return; }
    setSaving(true);
    const { data: profile } = await supabase
      .from('profiles').select('full_name').eq('user_id', userId).maybeSingle();
    const payload = {
      provider_id: selectedProvider,
      reviewer_id: userId,
      reviewer_name: profile?.full_name || 'Verified reviewer',
      rating: form.rating,
      quality_rating: form.quality_rating || null,
      communication_rating: form.communication_rating || null,
      timeliness_rating: form.timeliness_rating || null,
      title: form.title.trim() || null,
      comment: form.comment.trim() || null,
      opportunity_id: form.opportunity_id || null,
      evidence_link: form.evidence_link.trim() || null,
    };
    let error;
    if (editingId) {
      ({ error } = await supabase.from('dc_provider_reviews').update(payload).eq('id', editingId));
    } else {
      ({ error } = await supabase
        .from('dc_provider_reviews')
        .upsert(payload, { onConflict: 'provider_id,reviewer_id' }));
    }
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editingId ? 'Review updated' : 'Review posted');
    if (!editingId) {
      const prov = providers.find((p) => p.id === selectedProvider);
      if (prov?.created_by && prov.created_by !== userId) {
        notify({
          userId: prov.created_by,
          type: 'review',
          title: `New ${form.rating}★ review for ${prov.company_name}`,
          message: payload.title || payload.comment || 'A buyer left a proof-based review.',
          link: `${window.location.origin}/provider/${prov.id}`,
        });
      }
    }
    setOpen(false);
    resetForm();
    queryClient.invalidateQueries({ queryKey: ['dc_provider_reviews'] });
    queryClient.invalidateQueries({ queryKey: ['dc_providers'] });
  }

  async function remove(id: string) {
    const { error } = await supabase.from('dc_provider_reviews').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Review removed');
    queryClient.invalidateQueries({ queryKey: ['dc_provider_reviews'] });
    queryClient.invalidateQueries({ queryKey: ['dc_providers'] });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 font-mono">
              <MessageSquareQuote className="w-5 h-5 text-primary" /> Reviews &amp; Reputation
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Proof-based reviews build trust on CARROTT. Rate providers you have actually engaged with,
              link the related opportunity as proof, and add evidence where possible.
            </p>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Star className="w-4 h-4" /> Write a review</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit your review' : 'Write a review'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Provider</Label>
                  <Select value={selectedProvider} onValueChange={setSelectedProvider} disabled={!!editingId}>
                    <SelectTrigger><SelectValue placeholder="Select a provider" /></SelectTrigger>
                    <SelectContent>
                      {rankedProviders.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.company_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Overall rating</Label>
                  <div><StarPicker value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} /></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    ['quality_rating', 'Quality'],
                    ['communication_rating', 'Communication'],
                    ['timeliness_rating', 'Timeliness'],
                  ] as const).map(([key, label]) => (
                    <div key={key}>
                      <Label className="text-xs">{label}</Label>
                      <div>
                        <StarPicker
                          value={form[key]}
                          onChange={(v) => setForm((f) => ({ ...f, [key]: v }))}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Delivered Tier III build on schedule" />
                </div>
                <div>
                  <Label>Your experience</Label>
                  <Textarea value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} rows={4} />
                </div>
                <div>
                  <Label>Linked opportunity (proof of engagement)</Label>
                  <Select value={form.opportunity_id || 'none'} onValueChange={(v) => setForm((f) => ({ ...f, opportunity_id: v === 'none' ? '' : v }))}>
                    <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {opportunities.map((o) => (
                        <SelectItem key={o.id} value={o.id}>{o.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Evidence link</Label>
                  <Input value={form.evidence_link} onChange={(e) => setForm((f) => ({ ...f, evidence_link: e.target.value }))} placeholder="https://…" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit} disabled={saving} className="gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save changes' : 'Post review'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="space-y-4">
          {rankedProviders.map((p) => {
            const list = reviewsByProvider[p.id] ?? [];
            return (
              <Card key={p.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <CardTitle className="font-mono text-base flex items-center gap-2">
                      {(p.review_count ?? 0) > 0 && rankedProviders[0]?.id === p.id && (p.avg_rating ?? 0) > 0 && (
                        <Award className="w-4 h-4 text-amber-400" />
                      )}
                      {p.company_name}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm">
                      <Stars value={p.avg_rating ?? 0} />
                      <span className="font-mono font-semibold text-foreground">{(p.avg_rating ?? 0).toFixed(1)}</span>
                      <Badge variant="secondary">{p.review_count ?? 0} review{(p.review_count ?? 0) === 1 ? '' : 's'}</Badge>
                    </div>
                  </div>
                </CardHeader>
                {list.length > 0 && (
                  <CardContent className="space-y-3">
                    {list.map((r) => (
                      <div key={r.id} className="border-t border-border/50 pt-3 first:border-t-0 first:pt-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Stars value={r.rating} size={12} />
                              {r.title && <span className="font-medium text-sm text-foreground">{r.title}</span>}
                            </div>
                            {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                              <span>{r.reviewer_name || 'Reviewer'}</span>
                              <span>{new Date(r.created_at).toLocaleDateString()}</span>
                              {r.opportunity_id && <Badge variant="outline" className="text-[10px]">Verified engagement</Badge>}
                              {r.evidence_link && (
                                <a href={r.evidence_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                                  <Link2 className="w-3 h-3" /> Evidence
                                </a>
                              )}
                            </div>
                          </div>
                          {r.reviewer_id === userId && (
                            <div className="flex items-center gap-1 shrink-0">
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => startEdit(r)}>
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => remove(r.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
