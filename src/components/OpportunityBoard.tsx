import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Plus, Megaphone, Trash2, MessageSquarePlus, Inbox, CheckCircle2 } from 'lucide-react';
import { CONTINENTS, CAPABILITY_TAGS, CAPACITY_BANDS } from '@/lib/dc-marketplace';
import { notify } from '@/components/NotificationBell';

const OPPORTUNITY_TYPES = [
  { value: 'new_build', label: 'New build' },
  { value: 'expansion', label: 'Expansion' },
  { value: 'audit', label: 'Audit / compliance' },
  { value: 'cooling_upgrade', label: 'Cooling upgrade' },
  { value: 'ups_replacement', label: 'UPS replacement' },
  { value: 'generator_install', label: 'Generator installation' },
  { value: 'fire_upgrade', label: 'Fire compliance upgrade' },
  { value: 'bms_integration', label: 'BMS / DCIM integration' },
  { value: 'security_upgrade', label: 'Security upgrade' },
  { value: 'white_space', label: 'White space fit-out' },
  { value: 'commissioning', label: 'Commissioning' },
  { value: 'maintenance', label: 'Maintenance contract' },
  { value: 'emergency', label: 'Emergency support' },
] as const;

const REQUEST_TYPES = [
  { value: 'rfi', label: 'RFI — Request for Information', hint: 'Understand available solutions before deciding scope.' },
  { value: 'rfc', label: 'RFC — Request for Capability', hint: 'Find out who can deliver a defined scope.' },
  { value: 'rfq', label: 'RFQ — Request for Quotation', hint: 'Scope is mature enough to request pricing.' },
] as const;

const typeLabel = (v: string) => OPPORTUNITY_TYPES.find((t) => t.value === v)?.label ?? v;
const requestLabel = (v: string) => REQUEST_TYPES.find((t) => t.value === v)?.label.split(' — ')[0] ?? v.toUpperCase();

interface Opportunity {
  id: string;
  created_by: string;
  title: string;
  description: string | null;
  opportunity_type: string;
  request_type: string;
  continent: string | null;
  country: string | null;
  capacity_band: string | null;
  disciplines: string[];
  standards: string[];
  contact_email: string | null;
  status: string;
  created_at: string;
}

interface OppResponse {
  id: string;
  opportunity_id: string;
  created_by: string;
  capability_statement: string;
  region_served: string | null;
  availability: string | null;
  references_text: string | null;
  requested_meeting: boolean;
  created_at: string;
}

export default function OpportunityBoard({ userId, userEmail }: { userId?: string; userEmail?: string | null }) {
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState('all');
  const [filterContinent, setFilterContinent] = useState('all');

  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ['dc_opportunities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_opportunities')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Opportunity[];
    },
  });

  const { data: myResponses = [] } = useQuery({
    queryKey: ['dc_opportunity_responses', 'mine', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_opportunity_responses')
        .select('*')
        .eq('created_by', userId!);
      if (error) throw error;
      return (data ?? []) as OppResponse[];
    },
  });

  const respondedIds = new Set(myResponses.map((r) => r.opportunity_id));

  const filtered = opportunities.filter((o) => {
    if (filterType !== 'all' && o.opportunity_type !== filterType) return false;
    if (filterContinent !== 'all' && o.continent !== filterContinent) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Megaphone className="w-5 h-5 text-primary" /> Data Center Opportunities
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Owners and operators post real work. Providers respond with their capability — no jumping straight to price.
              </p>
            </div>
            <PostOpportunityDialog userId={userId} userEmail={userEmail} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All opportunity types</SelectItem>
                {OPPORTUNITY_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterContinent} onValueChange={setFilterContinent}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All regions</SelectItem>
                {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading opportunities…
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No open opportunities yet. Be the first to post one.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((o) => (
                <OpportunityCard
                  key={o.id}
                  opp={o}
                  userId={userId}
                  isOwner={o.created_by === userId}
                  hasResponded={respondedIds.has(o.id)}
                  onChanged={() => {
                    queryClient.invalidateQueries({ queryKey: ['dc_opportunities'] });
                    queryClient.invalidateQueries({ queryKey: ['dc_opportunity_responses'] });
                  }}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function OpportunityCard({
  opp, userId, isOwner, hasResponded, onChanged,
}: {
  opp: Opportunity; userId?: string; isOwner: boolean; hasResponded: boolean; onChanged: () => void;
}) {
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    const { error } = await supabase.from('dc_opportunities').delete().eq('id', opp.id);
    setDeleting(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Opportunity removed');
    onChanged();
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{opp.title}</CardTitle>
          <Badge variant="secondary" className="shrink-0">{requestLabel(opp.request_type)}</Badge>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          <Badge variant="outline">{typeLabel(opp.opportunity_type)}</Badge>
          {opp.continent && <Badge variant="outline">{opp.continent}{opp.country ? ` · ${opp.country}` : ''}</Badge>}
          {opp.capacity_band && <Badge variant="outline">{opp.capacity_band}</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {opp.description && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{opp.description}</p>}
        {opp.disciplines.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {opp.disciplines.map((d) => <Badge key={d} variant="secondary" className="text-[10px]">{d}</Badge>)}
          </div>
        )}
        <div className="flex items-center gap-2 pt-1">
          {isOwner ? (
            <>
              <ResponsesDialog opportunityId={opp.id} title={opp.title} />
              <Button variant="ghost" size="sm" onClick={remove} disabled={deleting} className="text-destructive">
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              </Button>
            </>
          ) : hasResponded ? (
            <Badge variant="secondary" className="gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Response sent</Badge>
          ) : (
            <RespondDialog opportunityId={opp.id} ownerId={opp.created_by} opportunityTitle={opp.title} userId={userId} onDone={onChanged} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function PostOpportunityDialog({ userId, userEmail }: { userId?: string; userEmail?: string | null }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', opportunity_type: 'new_build', request_type: 'rfc',
    continent: '', country: '', capacity_band: '', contact_email: userEmail ?? '',
  });
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [recipients, setRecipients] = useState<string[]>([]);
  const [builderSearch, setBuilderSearch] = useState('');

  // Only qualified turnkey builders can be invited to an RFI/RFP/RFQ.
  const { data: builders = [] } = useQuery({
    queryKey: ['qualified_turnkey_builders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_providers_public')
        .select('id, company_name, continent, country, created_by')
        .eq('provider_type', 'turnkey')
        .eq('turnkey_qualified', true)
        .order('score', { ascending: false });
      if (error) throw error;
      return (data ?? []) as { id: string; company_name: string; continent: string; country: string | null; created_by: string }[];
    },
  });

  const toggle = (d: string) =>
    setDisciplines((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);
  const toggleRecipient = (id: string) =>
    setRecipients((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);


  const submit = async () => {
    if (!userId) { toast.error('Please sign in'); return; }
    if (!form.title.trim()) { toast.error('Add a title'); return; }
    if (recipients.length === 0) { toast.error('Pick at least one turnkey builder who may see this request'); return; }
    setSaving(true);
    const { data: created, error } = await supabase.from('dc_opportunities').insert({
      created_by: userId,
      title: form.title.trim(),
      description: form.description.trim() || null,
      opportunity_type: form.opportunity_type,
      request_type: form.request_type,
      continent: form.continent || null,
      country: form.country.trim() || null,
      capacity_band: form.capacity_band || null,
      disciplines,
      contact_email: form.contact_email.trim() || null,
    }).select('id').single();
    if (error || !created) { setSaving(false); toast.error(error?.message ?? 'Could not post'); return; }

    const chosen = builders.filter((b) => recipients.includes(b.id));
    const { error: recErr } = await supabase.from('dc_opportunity_recipients').insert(
      chosen.map((b) => ({ opportunity_id: created.id, provider_id: b.id }))
    );
    setSaving(false);
    if (recErr) { toast.error(recErr.message); return; }
    chosen.forEach((b) => {
      if (b.created_by && b.created_by !== userId) {
        notify({
          userId: b.created_by,
          type: 'opportunity',
          title: 'You were invited to an RFP',
          message: `You can now see and respond to “${form.title.trim()}”.`,
        });
      }
    });
    toast.success(`Opportunity shared with ${chosen.length} turnkey builder${chosen.length > 1 ? 's' : ''}`);
    setOpen(false);
    setForm({ title: '', description: '', opportunity_type: 'new_build', request_type: 'rfc', continent: '', country: '', capacity_band: '', contact_email: userEmail ?? '' });
    setDisciplines([]);
    setRecipients([]);
    setBuilderSearch('');
    queryClient.invalidateQueries({ queryKey: ['dc_opportunities'] });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2"><Plus className="w-4 h-4" /> Post opportunity</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Post a data center opportunity</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. 1.5 MW Tier III-ready build in Tanzania" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Opportunity type</Label>
              <Select value={form.opportunity_type} onValueChange={(v) => setForm({ ...form, opportunity_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OPPORTUNITY_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Request type</Label>
              <Select value={form.request_type} onValueChange={(v) => setForm({ ...form, request_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REQUEST_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground -mt-2">
            {REQUEST_TYPES.find((t) => t.value === form.request_type)?.hint}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Region</Label>
              <Select value={form.continent} onValueChange={(v) => setForm({ ...form, continent: v })}>
                <SelectTrigger><SelectValue placeholder="Continent" /></SelectTrigger>
                <SelectContent>
                  {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Country</Label>
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Optional" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Capacity band</Label>
            <Select value={form.capacity_band} onValueChange={(v) => setForm({ ...form, capacity_band: v })}>
              <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
              <SelectContent>
                {CAPACITY_BANDS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Disciplines needed</Label>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto rounded-md border border-border p-2">
              {CAPABILITY_TAGS.map((d) => (
                <button type="button" key={d} onClick={() => toggle(d)}
                  className={`text-xs rounded-full border px-2.5 py-1 transition-colors ${disciplines.includes(d) ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-accent'}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the scope: IT racks, AI racks, cooling, redundancy, suppression, access control, BMS, commissioning…" />
          </div>
          <div className="space-y-1.5">
            <Label>Contact email</Label>
            <Input value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="Where providers reach you" />
          </div>

          <div className="space-y-1.5 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
            <Label className="text-amber-500">Share with turnkey builders *</Label>
            <p className="text-xs text-muted-foreground">
              Only qualified turnkey data center builders you tick will be able to see and respond to this request. Specialist suppliers never see RFI/RFP/RFQ requests.
            </p>
            <Input
              value={builderSearch}
              onChange={(e) => setBuilderSearch(e.target.value)}
              placeholder="Search builders…"
              className="h-8 text-sm"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{recipients.length} selected</span>
              <button
                type="button"
                className="text-primary hover:underline"
                onClick={() => setRecipients(recipients.length === builders.length ? [] : builders.map((b) => b.id))}
              >
                {recipients.length === builders.length ? 'Clear all' : 'Select all'}
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto rounded-md border border-border divide-y divide-border">
              {builders.length === 0 ? (
                <p className="text-xs text-muted-foreground p-3">No qualified turnkey builders listed yet.</p>
              ) : (
                builders
                  .filter((b) => b.company_name.toLowerCase().includes(builderSearch.toLowerCase()))
                  .map((b) => (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => toggleRecipient(b.id)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors ${recipients.includes(b.id) ? 'bg-primary/10' : 'hover:bg-accent'}`}
                    >
                      <span>
                        <span className="font-medium">{b.company_name}</span>
                        <span className="block text-xs text-muted-foreground">{[b.country, b.continent].filter(Boolean).join(' · ')}</span>
                      </span>
                      <span className={`shrink-0 rounded border w-4 h-4 flex items-center justify-center text-[10px] ${recipients.includes(b.id) ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>
                        {recipients.includes(b.id) ? '✓' : ''}
                      </span>
                    </button>
                  ))
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving}>

            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post opportunity'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RespondDialog({ opportunityId, ownerId, opportunityTitle, userId, onDone }: { opportunityId: string; ownerId?: string; opportunityTitle?: string; userId?: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ capability_statement: '', region_served: '', availability: '', references_text: '' });
  const [meeting, setMeeting] = useState(false);

  const submit = async () => {
    if (!userId) { toast.error('Please sign in'); return; }
    if (!form.capability_statement.trim()) { toast.error('Add a capability statement'); return; }
    setSaving(true);
    const { error } = await supabase.from('dc_opportunity_responses').insert({
      opportunity_id: opportunityId,
      created_by: userId,
      capability_statement: form.capability_statement.trim(),
      region_served: form.region_served.trim() || null,
      availability: form.availability.trim() || null,
      references_text: form.references_text.trim() || null,
      requested_meeting: meeting,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Response submitted');
    if (ownerId && ownerId !== userId) {
      notify({
        userId: ownerId,
        type: 'opportunity',
        title: 'New response to your opportunity',
        message: opportunityTitle ? `A provider responded to “${opportunityTitle}”.` : 'A provider responded to your opportunity.',
      });
    }
    setOpen(false);
    onDone();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary" className="gap-2"><MessageSquarePlus className="w-4 h-4" /> Respond</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Respond to this opportunity</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Capability statement</Label>
            <Textarea rows={4} value={form.capability_statement}
              onChange={(e) => setForm({ ...form, capability_statement: e.target.value })}
              placeholder="What you can deliver and why you fit this scope." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Region served</Label>
              <Input value={form.region_served} onChange={(e) => setForm({ ...form, region_served: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Availability</Label>
              <Input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="e.g. From Q3" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Project references</Label>
            <Textarea rows={2} value={form.references_text} onChange={(e) => setForm({ ...form, references_text: e.target.value })} placeholder="Optional" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={meeting} onCheckedChange={(c) => setMeeting(!!c)} /> Request a meeting
          </label>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit response'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResponsesDialog({ opportunityId, title }: { opportunityId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const { data: responses = [], isLoading } = useQuery({
    queryKey: ['dc_opportunity_responses', opportunityId],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_opportunity_responses')
        .select('*')
        .eq('opportunity_id', opportunityId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as OppResponse[];
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary" className="gap-2"><Inbox className="w-4 h-4" /> View responses</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="text-base">Responses · {title}</DialogTitle></DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading…
          </div>
        ) : responses.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No responses yet.</p>
        ) : (
          <div className="space-y-3">
            {responses.map((r) => (
              <Card key={r.id} className="border-border">
                <CardContent className="p-4 space-y-2">
                  <p className="text-sm whitespace-pre-wrap">{r.capability_statement}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {r.region_served && <Badge variant="outline">{r.region_served}</Badge>}
                    {r.availability && <Badge variant="outline">Avail: {r.availability}</Badge>}
                    {r.requested_meeting && <Badge variant="secondary">Meeting requested</Badge>}
                  </div>
                  {r.references_text && <p className="text-xs text-muted-foreground">References: {r.references_text}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
