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
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Plus, FileSignature, Trash2, CheckCircle2, Circle, Flag, CalendarDays, Coins } from 'lucide-react';
import { notify } from '@/components/NotificationBell';

interface ProviderLite {
  id: string;
  created_by: string;
  company_name: string;
}

interface Contract {
  id: string;
  client_id: string;
  provider_id: string | null;
  provider_owner_id: string | null;
  title: string;
  scope: string | null;
  currency: string;
  total_value: number | null;
  status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

interface Milestone {
  id: string;
  contract_id: string;
  title: string;
  description: string | null;
  amount: number | null;
  due_date: string | null;
  sequence: number;
  status: string;
  completed_at: string | null;
}

const STATUS_META: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-muted text-muted-foreground' },
  active: { label: 'Active', cls: 'bg-primary/15 text-primary' },
  completed: { label: 'Completed', cls: 'bg-emerald-500/15 text-emerald-400' },
  cancelled: { label: 'Cancelled', cls: 'bg-destructive/15 text-destructive' },
};

const CURRENCIES = ['USD', 'EUR', 'GBP', 'ZAR', 'AED', 'INR', 'CNY', 'JPY', 'AUD', 'NGN'];

const fmtMoney = (v: number | null | undefined, c: string) =>
  v == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(v);

export default function ContractsCenter({ providers, userId }: { providers: ProviderLite[]; userId?: string }) {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', provider_id: '', scope: '', currency: 'USD', total_value: '', start_date: '', end_date: '' });
  const [msForm, setMsForm] = useState<Record<string, { title: string; amount: string; due_date: string }>>({});

  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ['dc_contracts', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_contracts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as Contract[];
    },
  });

  const { data: milestones = [] } = useQuery({
    queryKey: ['dc_milestones', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_contract_milestones')
        .select('*')
        .order('sequence', { ascending: true });
      if (error) throw error;
      return data as Milestone[];
    },
  });

  const reset = () => setForm({ title: '', provider_id: '', scope: '', currency: 'USD', total_value: '', start_date: '', end_date: '' });

  const createContract = async () => {
    if (!userId) return;
    if (!form.title.trim() || !form.provider_id) { toast.error('Title and provider are required'); return; }
    const provider = providers.find((p) => p.id === form.provider_id);
    const { error } = await supabase.from('dc_contracts').insert({
      client_id: userId,
      provider_id: form.provider_id,
      provider_owner_id: provider?.created_by ?? null,
      title: form.title.trim(),
      scope: form.scope.trim() || null,
      currency: form.currency,
      total_value: form.total_value ? Number(form.total_value) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      status: 'active',
    });
    if (error) { toast.error(error.message); return; }
    if (provider?.created_by && provider.created_by !== userId) {
      await notify({ userId: provider.created_by, type: 'contract', title: 'New contract awarded', message: `You were awarded the contract "${form.title.trim()}".`, link: '/marketplace' });
    }
    toast.success('Contract created');
    reset();
    setCreateOpen(false);
    queryClient.invalidateQueries({ queryKey: ['dc_contracts'] });
  };

  const deleteContract = async (id: string) => {
    const { error } = await supabase.from('dc_contracts').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Contract deleted');
    queryClient.invalidateQueries({ queryKey: ['dc_contracts'] });
    queryClient.invalidateQueries({ queryKey: ['dc_milestones'] });
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('dc_contracts').update({ status }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    queryClient.invalidateQueries({ queryKey: ['dc_contracts'] });
  };

  const addMilestone = async (contract: Contract) => {
    const m = msForm[contract.id];
    if (!m?.title?.trim()) { toast.error('Milestone title is required'); return; }
    const existing = milestones.filter((x) => x.contract_id === contract.id);
    const { error } = await supabase.from('dc_contract_milestones').insert({
      contract_id: contract.id,
      title: m.title.trim(),
      amount: m.amount ? Number(m.amount) : null,
      due_date: m.due_date || null,
      sequence: existing.length,
    });
    if (error) { toast.error(error.message); return; }
    setMsForm((s) => ({ ...s, [contract.id]: { title: '', amount: '', due_date: '' } }));
    queryClient.invalidateQueries({ queryKey: ['dc_milestones'] });
  };

  const toggleMilestone = async (m: Milestone, contract: Contract) => {
    const done = m.status === 'completed';
    const { error } = await supabase.from('dc_contract_milestones')
      .update({ status: done ? 'pending' : 'completed', completed_at: done ? null : new Date().toISOString() })
      .eq('id', m.id);
    if (error) { toast.error(error.message); return; }
    if (!done) {
      const other = contract.client_id === userId ? contract.provider_owner_id : contract.client_id;
      if (other && other !== userId) {
        await notify({ userId: other, type: 'contract', title: 'Milestone completed', message: `"${m.title}" was marked complete on "${contract.title}".`, link: '/marketplace' });
      }
    }
    queryClient.invalidateQueries({ queryKey: ['dc_milestones'] });
  };

  const deleteMilestone = async (id: string) => {
    const { error } = await supabase.from('dc_contract_milestones').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    queryClient.invalidateQueries({ queryKey: ['dc_milestones'] });
  };

  if (!userId) {
    return <p className="text-sm text-muted-foreground font-mono">Sign in to manage contracts and milestones.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-mono font-semibold text-foreground flex items-center gap-2">
            <FileSignature className="w-4 h-4 text-primary" /> Contracts & Milestones
          </h2>
          <p className="text-xs text-muted-foreground font-mono">Track awarded work, payment milestones and delivery progress.</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 font-mono"><Plus className="w-4 h-4" /> New contract</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-mono">Create contract</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label className="font-mono text-xs">Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Tier III white-space fit-out" />
              </div>
              <div>
                <Label className="font-mono text-xs">Provider</Label>
                <Select value={form.provider_id} onValueChange={(v) => setForm({ ...form, provider_id: v })}>
                  <SelectTrigger className="font-mono text-xs"><SelectValue placeholder="Select provider" /></SelectTrigger>
                  <SelectContent>
                    {providers.map((p) => <SelectItem key={p.id} value={p.id}>{p.company_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="font-mono text-xs">Scope</Label>
                <Textarea value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="font-mono text-xs">Currency</Label>
                  <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                    <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="font-mono text-xs">Total value</Label>
                  <Input type="number" value={form.total_value} onChange={(e) => setForm({ ...form, total_value: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="font-mono text-xs">Start date</Label>
                  <Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                </div>
                <div>
                  <Label className="font-mono text-xs">End date</Label>
                  <Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={createContract} className="font-mono">Create contract</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground font-mono text-sm"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
      ) : contracts.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground font-mono">No contracts yet. Award work to a provider to get started.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {contracts.map((c) => {
            const ms = milestones.filter((m) => m.contract_id === c.id);
            const done = ms.filter((m) => m.status === 'completed').length;
            const pct = ms.length ? Math.round((done / ms.length) * 100) : 0;
            const isClient = c.client_id === userId;
            const provider = providers.find((p) => p.id === c.provider_id);
            const meta = STATUS_META[c.status] ?? STATUS_META.draft;
            const mf = msForm[c.id] ?? { title: '', amount: '', due_date: '' };
            return (
              <Card key={c.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="font-mono text-base flex items-center gap-2">{c.title}
                        <Badge className={`${meta.cls} font-mono text-[10px]`}>{meta.label}</Badge>
                        <Badge variant="outline" className="font-mono text-[10px]">{isClient ? 'You are the client' : 'You are the provider'}</Badge>
                      </CardTitle>
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        {provider?.company_name ?? 'Provider'} · {fmtMoney(c.total_value, c.currency)}
                        {c.start_date && <> · <CalendarDays className="inline w-3 h-3" /> {c.start_date}{c.end_date ? ` → ${c.end_date}` : ''}</>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={c.status} onValueChange={(v) => updateStatus(c.id, v)}>
                        <SelectTrigger className="w-[130px] h-8 font-mono text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(STATUS_META).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      {isClient && (
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteContract(c.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {c.scope && <p className="text-sm text-muted-foreground">{c.scope}</p>}
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono mb-1">
                      <span className="text-muted-foreground">Milestone progress</span>
                      <span className="text-foreground">{done}/{ms.length} · {pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    {ms.map((m) => (
                      <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border/60 px-3 py-2">
                        <button onClick={() => toggleMilestone(m, c)} className="shrink-0">
                          {m.status === 'completed'
                            ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            : <Circle className="w-5 h-5 text-muted-foreground" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-mono ${m.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{m.title}</p>
                          <p className="text-[11px] text-muted-foreground font-mono flex items-center gap-3">
                            {m.amount != null && <span className="flex items-center gap-1"><Coins className="w-3 h-3" />{fmtMoney(m.amount, c.currency)}</span>}
                            {m.due_date && <span className="flex items-center gap-1"><Flag className="w-3 h-3" />{m.due_date}</span>}
                          </p>
                        </div>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteMilestone(m.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-end gap-2 pt-1">
                    <div className="flex-1 min-w-[140px]">
                      <Label className="font-mono text-[10px] text-muted-foreground">Milestone</Label>
                      <Input className="h-8 text-xs" value={mf.title} onChange={(e) => setMsForm((s) => ({ ...s, [c.id]: { ...mf, title: e.target.value } }))} placeholder="e.g. Design sign-off" />
                    </div>
                    <div className="w-24">
                      <Label className="font-mono text-[10px] text-muted-foreground">Amount</Label>
                      <Input className="h-8 text-xs" type="number" value={mf.amount} onChange={(e) => setMsForm((s) => ({ ...s, [c.id]: { ...mf, amount: e.target.value } }))} />
                    </div>
                    <div className="w-36">
                      <Label className="font-mono text-[10px] text-muted-foreground">Due</Label>
                      <Input className="h-8 text-xs" type="date" value={mf.due_date} onChange={(e) => setMsForm((s) => ({ ...s, [c.id]: { ...mf, due_date: e.target.value } }))} />
                    </div>
                    <Button size="sm" variant="outline" className="h-8 gap-1 font-mono" onClick={() => addMilestone(c)}><Plus className="w-3.5 h-3.5" /> Add</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
