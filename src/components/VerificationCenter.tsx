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
import {
  ShieldCheck, Loader2, BadgeCheck, Clock, XCircle, CheckCircle2, ShieldAlert, Send,
} from 'lucide-react';
import { VERIFICATION_BADGES } from '@/lib/dc-marketplace';

interface ProviderLite {
  id: string;
  company_name: string;
  created_by: string;
  verification_badges?: string[] | null;
  verified?: boolean | null;
}

interface VerificationRequest {
  id: string;
  provider_id: string;
  created_by: string;
  badge: string;
  evidence_note: string | null;
  evidence_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewer_note: string | null;
  reviewed_at: string | null;
  created_at: string;
}

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  approved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  rejected: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export default function VerificationCenter({
  providers,
  userId,
}: {
  providers: ProviderLite[];
  userId?: string;
}) {
  const queryClient = useQueryClient();

  const { data: isAdmin = false } = useQuery({
    queryKey: ['is_admin', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId!)
        .eq('role', 'admin')
        .maybeSingle();
      return !!data;
    },
  });

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['dc_verification_requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_verification_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as VerificationRequest[];
    },
  });

  const providerName = (id: string) =>
    providers.find((p) => p.id === id)?.company_name ?? 'Unknown company';

  const myProviders = useMemo(
    () => providers.filter((p) => p.created_by === userId),
    [providers, userId],
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['dc_verification_requests'] });
    queryClient.invalidateQueries({ queryKey: ['dc_providers'] });
  };

  // ----- Owner: submit a request -----
  const [open, setOpen] = useState(false);
  const [provId, setProvId] = useState<string>('');
  const [badge, setBadge] = useState<string>('');
  const [note, setNote] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!provId || !badge) {
      toast.error('Choose a company and a badge');
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from('dc_verification_requests').insert({
      provider_id: provId,
      created_by: userId,
      badge,
      evidence_note: note || null,
      evidence_url: url || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Verification requested — our reviewers will assess your evidence.');
    setOpen(false);
    setBadge(''); setNote(''); setUrl('');
    refresh();
  };

  // ----- Admin: review -----
  const [reviewing, setReviewing] = useState<string | null>(null);
  const decide = async (req: VerificationRequest, status: 'approved' | 'rejected', reviewerNote: string) => {
    setReviewing(req.id);
    const { error } = await supabase
      .from('dc_verification_requests')
      .update({ status, reviewer_note: reviewerNote || null })
      .eq('id', req.id);
    setReviewing(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(status === 'approved' ? 'Badge awarded' : 'Request rejected');
    refresh();
  };

  const cancel = async (id: string) => {
    const { error } = await supabase.from('dc_verification_requests').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Request withdrawn');
    refresh();
  };

  const myRequests = requests.filter((r) => r.created_by === userId);
  const pendingQueue = requests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Verification Centre
          </h3>
          <p className="text-sm text-muted-foreground max-w-2xl mt-1">
            Trust on CARROTT is earned through proof, not stars. Submit evidence for each badge — our
            reviewers assess it and award badges that appear on your public capability passport.
          </p>
        </div>

        {myProviders.length > 0 && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Send className="w-4 h-4" /> Request verification</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Request a verification badge</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Company</Label>
                  <Select value={provId} onValueChange={setProvId}>
                    <SelectTrigger><SelectValue placeholder="Select your company" /></SelectTrigger>
                    <SelectContent>
                      {myProviders.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.company_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Badge</Label>
                  <Select value={badge} onValueChange={setBadge}>
                    <SelectTrigger><SelectValue placeholder="Which trust badge?" /></SelectTrigger>
                    <SelectContent>
                      {VERIFICATION_BADGES.map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Evidence summary</Label>
                  <Textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Describe the proof you can supply (registration number, OEM letter, completion certificate, safety file, reference contact…)."
                    rows={4}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Evidence link (optional)</Label>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://… (document, drive folder, certificate)"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit} disabled={submitting} className="gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />} Submit for review
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading && (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      )}

      {/* Admin reviewer queue */}
      {isAdmin && (
        <Card className="border-amber-500/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" /> Reviewer queue
              <Badge variant="outline" className="ml-1 font-mono text-[10px]">{pendingQueue.length} pending</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingQueue.length === 0 && (
              <p className="text-sm text-muted-foreground font-mono">No requests awaiting review.</p>
            )}
            {pendingQueue.map((r) => (
              <ReviewRow
                key={r.id}
                req={r}
                company={providerName(r.provider_id)}
                busy={reviewing === r.id}
                onDecide={decide}
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* My requests */}
      {myProviders.length === 0 ? (
        <p className="text-sm text-muted-foreground font-mono">
          List your company first (in “List Your Company”) to request verification badges.
        </p>
      ) : (
        <div className="space-y-4">
          {myProviders.map((p) => {
            const reqs = myRequests.filter((r) => r.provider_id === p.id);
            const awarded = p.verification_badges ?? [];
            return (
              <Card key={p.id}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    {p.company_name}
                    {awarded.length > 0 && (
                      <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono">
                        <BadgeCheck className="w-3 h-3 mr-1" />{awarded.length} verified
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {VERIFICATION_BADGES.map((b) => {
                      const isAwarded = awarded.includes(b);
                      const req = reqs.find((r) => r.badge === b && r.status === 'pending');
                      const rejected = reqs.find((r) => r.badge === b && r.status === 'rejected');
                      return (
                        <Badge
                          key={b}
                          variant="outline"
                          className={`text-[10px] font-mono ${
                            isAwarded
                              ? 'border-emerald-500/40 text-emerald-400'
                              : req
                              ? 'border-amber-500/40 text-amber-400'
                              : rejected
                              ? 'border-rose-500/40 text-rose-400'
                              : 'border-border text-muted-foreground'
                          }`}
                        >
                          {isAwarded ? <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
                            : req ? <Clock className="w-2.5 h-2.5 mr-1" />
                            : rejected ? <XCircle className="w-2.5 h-2.5 mr-1" /> : null}
                          {b}{req ? ' · pending' : rejected ? ' · rejected' : ''}
                        </Badge>
                      );
                    })}
                  </div>
                  {reqs.filter((r) => r.status === 'pending').length > 0 && (
                    <div className="space-y-1.5 border-t border-border pt-3">
                      {reqs.filter((r) => r.status === 'pending').map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-muted-foreground">{r.badge}</span>
                          <Button variant="ghost" size="sm" className="h-6 text-[10px] text-rose-400" onClick={() => cancel(r.id)}>
                            Withdraw
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  {reqs.some((r) => r.status === 'rejected' && r.reviewer_note) && (
                    <div className="space-y-1 border-t border-border pt-3">
                      {reqs.filter((r) => r.status === 'rejected' && r.reviewer_note).map((r) => (
                        <p key={r.id} className="text-[11px] font-mono text-rose-400/80">
                          {r.badge}: {r.reviewer_note}
                        </p>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReviewRow({
  req, company, busy, onDecide,
}: {
  req: VerificationRequest;
  company: string;
  busy: boolean;
  onDecide: (r: VerificationRequest, s: 'approved' | 'rejected', note: string) => void;
}) {
  const [note, setNote] = useState('');
  return (
    <div className="rounded-lg border border-border p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="font-medium text-sm">{company}</span>
          <Badge className={`ml-2 text-[10px] font-mono border ${STATUS_STYLE[req.status]}`}>{req.badge}</Badge>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</span>
      </div>
      {req.evidence_note && <p className="text-xs text-muted-foreground">{req.evidence_note}</p>}
      {req.evidence_url && (
        <a href={req.evidence_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary break-all">
          {req.evidence_url}
        </a>
      )}
      <Input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Reviewer note (shown to the provider on rejection)"
        className="h-8 text-xs"
      />
      <div className="flex gap-2">
        <Button size="sm" className="h-7 gap-1 bg-emerald-600 hover:bg-emerald-600/90" disabled={busy} onClick={() => onDecide(req, 'approved', note)}>
          {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />} Approve
        </Button>
        <Button size="sm" variant="outline" className="h-7 gap-1 border-rose-500/40 text-rose-400" disabled={busy} onClick={() => onDecide(req, 'rejected', note)}>
          <XCircle className="w-3 h-3" /> Reject
        </Button>
      </div>
    </div>
  );
}
