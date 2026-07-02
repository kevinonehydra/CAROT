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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Loader2, Plus, Trash2, Ship, Package, Gavel, MapPin, Anchor, Check, X, Truck, Boxes,
  Globe2, Route, Container, ShieldCheck,
} from 'lucide-react';
import ContainerVisualizer from '@/components/ContainerVisualizer';
import {
  INCOTERMS, CONTAINER_TYPES, SHIPPING_PRICING_MODES, SHIPPING_DESIGN_MODES,
  SHIPPING_CURRENCIES, EQUIPMENT_CATEGORIES, lookupHsCode, cargoVolume, cargoWeight,
  containerVolume, getContainer, type CargoLine,
} from '@/lib/dc-marketplace';

interface Shipment {
  id: string;
  created_by: string;
  provider_id: string | null;
  title: string;
  origin: string;
  destination: string;
  incoterm: string;
  container_size: string;
  design_mode: string;
  pricing_mode: string;
  listed_price: number | null;
  currency: string;
  total_weight_kg: number;
  total_volume_m3: number;
  fill_percent: number;
  cargo: CargoLine[];
  ready_date: string | null;
  notes: string | null;
  status: string;
  created_at: string;
}

interface Bid {
  id: string;
  shipment_id: string;
  created_by: string;
  provider_id: string | null;
  agent_name: string;
  price: number;
  currency: string;
  transit_days: number | null;
  note: string | null;
  status: string;
}

interface ProviderLite {
  id: string;
  created_by: string;
  company_name: string;
  provider_type: string;
}

export default function ShippingMarketplace({
  userId, providers,
}: {
  userId?: string;
  providers: ProviderLite[];
}) {
  const qc = useQueryClient();
  const myProviders = providers.filter((p) => p.created_by === userId);
  const shippingAgent = myProviders.find((p) => p.provider_type === 'shipping');
  const shipperProvider = myProviders.find((p) => p.provider_type === 'turnkey' || p.provider_type === 'specialist');
  const isAgent = !!shippingAgent;

  const { data: shipments = [], isLoading } = useQuery({
    queryKey: ['dc_shipments'],
    queryFn: async () => {
      const { data, error } = await supabase.from('dc_shipments').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Shipment[];
    },
  });

  const { data: bids = [] } = useQuery({
    queryKey: ['dc_shipping_bids'],
    queryFn: async () => {
      const { data, error } = await supabase.from('dc_shipping_bids').select('*').order('price', { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Bid[];
    },
    enabled: !!userId,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['dc_shipments'] });
    qc.invalidateQueries({ queryKey: ['dc_shipping_bids'] });
  };

  const providerName = (id: string | null) => providers.find((p) => p.id === id)?.company_name ?? 'Shipper';

  const openShipments = shipments.filter((s) => (s.status ?? 'open') === 'open').length;
  const activeAgents = new Set(bids.map((b) => b.created_by)).size;
  const lanes = new Set(shipments.map((s) => `${s.origin} → ${s.destination}`)).size;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/10 via-background to-background p-6">
        <div className="absolute -right-10 -top-10 opacity-10 pointer-events-none">
          <Globe2 className="w-48 h-48 text-primary" />
        </div>
        <div className="relative">
          <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-widest mb-3">
            <Route className="w-3 h-3 mr-1" /> Logistics Intelligence
          </Badge>
          <h2 className="font-mono text-2xl font-bold text-foreground flex items-center gap-2">
            <Ship className="w-6 h-6 text-primary" /> Global Shipping Network
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            The trusted trade lane for critical infrastructure. Turnkey builders and specialist suppliers post cargo;
            vetted logistics agents compete to move it across every continent. Design your load in 3D, auto-pull HS
            codes, run bid wars or list fixed rates — all on your chosen Incoterm.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <NetStat icon={Container} label="Open cargo" value={openShipments} />
            <NetStat icon={Truck} label="Active agents" value={activeAgents} />
            <NetStat icon={Route} label="Trade lanes" value={lanes} />
            <NetStat icon={ShieldCheck} label="Incoterms" value={INCOTERMS.length} />
          </div>
        </div>
      </div>

      <Tabs defaultValue={isAgent ? 'board' : 'post'} className="w-full">
        <TabsList className="font-mono text-xs">
          <TabsTrigger value="post" className="gap-1.5"><Boxes className="w-3.5 h-3.5" /> Post cargo</TabsTrigger>
          <TabsTrigger value="board" className="gap-1.5"><Anchor className="w-3.5 h-3.5" /> Shipments board</TabsTrigger>
          <TabsTrigger value="mine" className="gap-1.5"><Truck className="w-3.5 h-3.5" /> {isAgent ? 'My bids' : 'My shipments'}</TabsTrigger>
        </TabsList>

        <TabsContent value="post" className="mt-4">
          <PostShipment userId={userId} shipperProvider={shipperProvider} isAgent={isAgent} onDone={refresh} />
        </TabsContent>

        <TabsContent value="board" className="mt-4">
          <ShipmentsBoard
            shipments={shipments} bids={bids} loading={isLoading} userId={userId}
            isAgent={isAgent} agentName={shippingAgent?.company_name}
            agentProviderId={shippingAgent?.id} providerName={providerName} onChange={refresh}
          />
        </TabsContent>

        <TabsContent value="mine" className="mt-4">
          {isAgent ? (
            <MyBids bids={bids.filter((b) => b.created_by === userId)} shipments={shipments} />
          ) : (
            <ShipmentsBoard
              shipments={shipments.filter((s) => s.created_by === userId)} bids={bids} loading={isLoading}
              userId={userId} isAgent={false} providerName={providerName} onChange={refresh} ownerMode
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NetStat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 backdrop-blur px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="w-3.5 h-3.5 text-primary" />
        <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono text-xl font-bold text-foreground mt-1">{value}</div>
    </div>
  );
}

// ============================ Post shipment ============================
function PostShipment({
  userId, shipperProvider, isAgent, onDone,
}: {
  userId?: string;
  shipperProvider?: ProviderLite;
  isAgent: boolean;
  onDone: () => void;
}) {
  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [incoterm, setIncoterm] = useState('FOB');
  const [containerSize, setContainerSize] = useState('6m');
  const [designMode, setDesignMode] = useState('rough');
  const [pricingMode, setPricingMode] = useState('bid');
  const [listedPrice, setListedPrice] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [readyDate, setReadyDate] = useState('');
  const [notes, setNotes] = useState('');
  const [cargo, setCargo] = useState<CargoLine[]>([]);
  const [saving, setSaving] = useState(false);

  const container = getContainer(containerSize);
  const totalVolume = cargo.reduce((s, c) => s + cargoVolume(c), 0);
  const totalWeight = cargo.reduce((s, c) => s + cargoWeight(c), 0);
  const fill = containerVolume(containerSize) > 0 ? Math.min(100, (totalVolume / containerVolume(containerSize)) * 100) : 0;

  const addLine = () => {
    setCargo((c) => [...c, {
      id: crypto.randomUUID(), name: '', qty: 1, lengthM: 0.6, widthM: 0.6, heightM: 0.6, weightKg: 50, category: '', hsCode: '',
    }]);
  };
  const updateLine = (id: string, patch: Partial<CargoLine>) => {
    setCargo((c) => c.map((l) => {
      if (l.id !== id) return l;
      const next = { ...l, ...patch };
      // Auto-pull HS code from the item name / category (detailed design).
      if ((patch.name !== undefined || patch.category !== undefined) && !patch.hsCode) {
        const hit = lookupHsCode(`${next.name} ${next.category}`);
        if (hit) next.hsCode = hit.hsCode;
      }
      return next;
    }));
  };
  const removeLine = (id: string) => setCargo((c) => c.filter((l) => l.id !== id));

  const submit = async () => {
    if (!userId) { toast.error('Sign in to post a shipment'); return; }
    if (!title.trim() || !origin.trim() || !destination.trim()) { toast.error('Add a title, origin and destination'); return; }
    if (pricingMode === 'listed' && !listedPrice) { toast.error('Enter your listed price or switch to bidding'); return; }
    setSaving(true);
    const { error } = await supabase.from('dc_shipments').insert({
      created_by: userId,
      provider_id: shipperProvider?.id ?? null,
      title: title.trim(),
      origin: origin.trim(),
      destination: destination.trim(),
      incoterm,
      container_size: containerSize,
      design_mode: designMode,
      pricing_mode: pricingMode,
      listed_price: pricingMode === 'listed' ? parseFloat(listedPrice) || 0 : null,
      currency,
      total_weight_kg: totalWeight,
      total_volume_m3: totalVolume,
      fill_percent: fill,
      cargo: JSON.parse(JSON.stringify(designMode === 'detailed' ? cargo : [])),
      ready_date: readyDate || null,
      notes: notes || null,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Shipment posted — agents can now quote');
    setTitle(''); setOrigin(''); setDestination(''); setListedPrice(''); setNotes(''); setCargo([]);
    onDone();
  };

  if (isAgent) {
    return (
      <Card className="border-border">
        <CardContent className="py-8 text-center">
          <p className="font-mono text-sm text-muted-foreground">You are registered as a logistics agent. Head to the Shipments board to bid on cargo.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-mono text-sm flex items-center gap-2"><Package className="w-4 h-4 text-primary" /> Shipment details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Shipment title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. UPS + battery cabinets to Lagos" className="font-mono text-xs h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Origin *</Label>
                <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Rotterdam, NL" className="font-mono text-xs h-9" />
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> Destination *</Label>
                <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Lagos, NG" className="font-mono text-xs h-9" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground">Incoterm 2020</Label>
                <Select value={incoterm} onValueChange={setIncoterm}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{INCOTERMS.map((i) => <SelectItem key={i.value} value={i.value} className="text-xs">{i.label}</SelectItem>)}</SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">{INCOTERMS.find((i) => i.value === incoterm)?.desc}</p>
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground">Container</Label>
                <Select value={containerSize} onValueChange={setContainerSize}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{CONTAINER_TYPES.map((c) => <SelectItem key={c.value} value={c.value} className="text-xs">{c.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground">Ready date</Label>
                <Input type="date" value={readyDate} onChange={(e) => setReadyDate(e.target.value)} className="font-mono text-xs h-9" />
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{SHIPPING_CURRENCIES.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-mono text-sm">Pricing & design mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">How do you want to price it?</Label>
              <div className="grid grid-cols-2 gap-2">
                {SHIPPING_PRICING_MODES.map((m) => (
                  <button key={m.value} onClick={() => setPricingMode(m.value)}
                    className={`text-left rounded-md border p-2.5 transition-colors ${pricingMode === m.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <span className="font-mono text-xs font-semibold text-foreground flex items-center gap-1"><Gavel className="w-3 h-3" /> {m.label}</span>
                    <span className="text-[10px] text-muted-foreground block mt-0.5">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            {pricingMode === 'listed' && (
              <div className="space-y-1">
                <Label className="font-mono text-xs text-muted-foreground">Your target price ({currency})</Label>
                <Input type="number" value={listedPrice} onChange={(e) => setListedPrice(e.target.value)} className="font-mono text-xs h-9" />
              </div>
            )}
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Design mode</Label>
              <div className="grid grid-cols-2 gap-2">
                {SHIPPING_DESIGN_MODES.map((m) => (
                  <button key={m.value} onClick={() => setDesignMode(m.value)}
                    className={`text-left rounded-md border p-2.5 transition-colors ${designMode === m.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <span className="font-mono text-xs font-semibold text-foreground">{m.label}</span>
                    <span className="text-[10px] text-muted-foreground block mt-0.5">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Notes for agents</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="font-mono text-xs" placeholder="Hazardous? Fragile? Delivery window?" />
            </div>
          </CardContent>
        </Card>

        {designMode === 'detailed' && (
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-mono text-sm flex items-center justify-between">
                <span>Cargo lines (HS codes auto-pull)</span>
                <Button size="sm" variant="outline" className="font-mono text-xs h-7 gap-1" onClick={addLine}><Plus className="w-3 h-3" /> Line</Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cargo.length === 0 && <p className="text-center text-xs text-muted-foreground py-4 font-mono">Add cargo lines — the container fills live as you type.</p>}
              {cargo.map((l) => (
                <div key={l.id} className="rounded-md border border-border p-3 space-y-2">
                  <div className="flex gap-2">
                    <Input value={l.name} onChange={(e) => updateLine(l.id, { name: e.target.value })} placeholder="Item name" className="font-mono text-xs h-8 flex-1" />
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeLine(l.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                  <Select value={l.category} onValueChange={(v) => updateLine(l.id, { category: v })}>
                    <SelectTrigger className="font-mono text-xs h-8"><SelectValue placeholder="Category (helps HS lookup)" /></SelectTrigger>
                    <SelectContent>{EQUIPMENT_CATEGORIES.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
                  </Select>
                  <div className="grid grid-cols-5 gap-1.5">
                    <NumField label="Qty" value={l.qty} onChange={(v) => updateLine(l.id, { qty: v })} />
                    <NumField label="L(m)" value={l.lengthM} onChange={(v) => updateLine(l.id, { lengthM: v })} step={0.05} />
                    <NumField label="W(m)" value={l.widthM} onChange={(v) => updateLine(l.id, { widthM: v })} step={0.05} />
                    <NumField label="H(m)" value={l.heightM} onChange={(v) => updateLine(l.id, { heightM: v })} step={0.05} />
                    <NumField label="kg ea" value={l.weightKg} onChange={(v) => updateLine(l.id, { weightKg: v })} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="font-mono text-[9px]">{l.hsCode ? `HS ${l.hsCode}` : 'HS: —'}</Badge>
                    <span className="text-[10px] text-muted-foreground font-mono">{cargoVolume(l).toFixed(2)} m³ · {cargoWeight(l)} kg</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Button className="w-full font-mono text-xs gap-2" onClick={submit} disabled={saving}>
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ship className="w-3.5 h-3.5" />} Post shipment
        </Button>
      </div>

      <div className="lg:sticky lg:top-4 self-start space-y-3">
        <p className="font-mono text-xs text-muted-foreground flex items-center gap-1"><Boxes className="w-3.5 h-3.5" /> Live container — drag to rotate</p>
        <ContainerVisualizer containerValue={containerSize} cargo={designMode === 'detailed' ? cargo : []} />
        {designMode === 'rough' && (
          <p className="text-[11px] text-muted-foreground font-mono">Rough mode gives agents a ballpark by container size. Switch to detailed design to fill the container and auto-pull HS codes.</p>
        )}
      </div>
    </div>
  );
}

function NumField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div className="space-y-0.5">
      <Label className="font-mono text-[9px] text-muted-foreground">{label}</Label>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value) || 0)} className="font-mono text-[11px] h-8 px-1.5" />
    </div>
  );
}

// ============================ Shipments board ============================
function ShipmentsBoard({
  shipments, bids, loading, userId, isAgent, agentName, agentProviderId, providerName, onChange, ownerMode,
}: {
  shipments: Shipment[];
  bids: Bid[];
  loading: boolean;
  userId?: string;
  isAgent: boolean;
  agentName?: string;
  agentProviderId?: string;
  providerName: (id: string | null) => string;
  onChange: () => void;
  ownerMode?: boolean;
}) {
  if (loading) return <div className="py-12 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>;
  if (shipments.length === 0) {
    return <Card className="border-border"><CardContent className="py-10 text-center"><p className="font-mono text-sm text-muted-foreground">No shipments {ownerMode ? 'posted yet' : 'on the board yet'}.</p></CardContent></Card>;
  }
  return (
    <div className="space-y-4">
      {shipments.map((s) => (
        <ShipmentCard
          key={s.id} shipment={s} bids={bids.filter((b) => b.shipment_id === s.id)}
          userId={userId} isAgent={isAgent} agentName={agentName} agentProviderId={agentProviderId}
          providerName={providerName} onChange={onChange}
        />
      ))}
    </div>
  );
}

function ShipmentCard({
  shipment: s, bids, userId, isAgent, agentName, agentProviderId, providerName, onChange,
}: {
  shipment: Shipment;
  bids: Bid[];
  userId?: string;
  isAgent: boolean;
  agentName?: string;
  agentProviderId?: string;
  providerName: (id: string | null) => string;
  onChange: () => void;
}) {
  const isOwner = s.created_by === userId;
  const cargo = Array.isArray(s.cargo) ? s.cargo : [];
  const container = getContainer(s.container_size);
  const [bidPrice, setBidPrice] = useState('');
  const [transit, setTransit] = useState('');
  const [bidNote, setBidNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const myBid = bids.find((b) => b.created_by === userId);
  const lowest = bids.length ? Math.min(...bids.map((b) => b.price)) : null;

  const placeBid = async () => {
    if (!bidPrice) { toast.error('Enter your quote'); return; }
    setPlacing(true);
    const { error } = await supabase.from('dc_shipping_bids').insert({
      shipment_id: s.id,
      created_by: userId,
      provider_id: agentProviderId ?? null,
      agent_name: agentName ?? 'Logistics agent',
      price: parseFloat(bidPrice) || 0,
      currency: s.currency,
      transit_days: transit ? parseInt(transit) : null,
      note: bidNote || null,
    });
    setPlacing(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Bid submitted');
    setBidPrice(''); setTransit(''); setBidNote('');
    onChange();
  };

  const accept = async (bid: Bid) => {
    const { error: e1 } = await supabase.from('dc_shipping_bids').update({ status: 'accepted' }).eq('id', bid.id);
    if (e1) { toast.error(e1.message); return; }
    await supabase.from('dc_shipments').update({ status: 'awarded' }).eq('id', s.id);
    toast.success(`Awarded to ${bid.agent_name}`);
    onChange();
  };

  const removeShipment = async () => {
    const { error } = await supabase.from('dc_shipments').delete().eq('id', s.id);
    if (error) { toast.error(error.message); return; }
    toast.success('Shipment removed');
    onChange();
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="font-mono text-sm text-foreground">{s.title}</CardTitle>
            <p className="text-xs text-muted-foreground font-mono mt-1 flex items-center gap-1.5 flex-wrap">
              <MapPin className="w-3 h-3" /> {s.origin} → {s.destination}
              <span className="opacity-50">·</span> by {providerName(s.provider_id)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge className="font-mono text-[9px] bg-primary/15 text-primary border-primary/30">{s.incoterm}</Badge>
            <Badge variant="outline" className="font-mono text-[9px]">{container.label}</Badge>
            {s.status === 'awarded' && <Badge variant="secondary" className="font-mono text-[9px]">Awarded</Badge>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-3 text-[11px] font-mono text-muted-foreground">
          <span>Mode: <span className="text-foreground">{s.design_mode === 'detailed' ? 'Detailed' : 'Rough estimate'}</span></span>
          {s.design_mode === 'detailed' && <span>Fill: <span className="text-foreground">{s.fill_percent?.toFixed(0)}%</span></span>}
          {s.total_weight_kg > 0 && <span>Weight: <span className="text-foreground">{s.total_weight_kg.toLocaleString()} kg</span></span>}
          {s.ready_date && <span>Ready: <span className="text-foreground">{s.ready_date}</span></span>}
          <span>Pricing: <span className="text-foreground">{s.pricing_mode === 'listed' ? `Listed ${s.currency} ${s.listed_price?.toLocaleString()}` : 'Open for bids'}</span></span>
        </div>

        {cargo.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {cargo.map((c, i) => (
              <Badge key={i} variant="outline" className="font-mono text-[9px]">
                {c.qty}× {c.name || 'item'}{c.hsCode ? ` · HS ${c.hsCode}` : ''}
              </Badge>
            ))}
          </div>
        )}

        {s.notes && <p className="text-[11px] text-muted-foreground">{s.notes}</p>}

        {/* Agent bidding */}
        {isAgent && !isOwner && s.status !== 'awarded' && s.pricing_mode === 'bid' && (
          <div className="rounded-md border border-border p-3 space-y-2 bg-muted/30">
            <p className="font-mono text-xs font-semibold text-foreground flex items-center gap-1"><Gavel className="w-3 h-3" /> {myBid ? 'Update your quote' : 'Submit a quote'}</p>
            {lowest !== null && <p className="text-[10px] text-muted-foreground font-mono">Lowest bid so far: {s.currency} {lowest.toLocaleString()}</p>}
            <div className="grid grid-cols-3 gap-2">
              <Input type="number" value={bidPrice} onChange={(e) => setBidPrice(e.target.value)} placeholder={`Price (${s.currency})`} className="font-mono text-xs h-8" />
              <Input type="number" value={transit} onChange={(e) => setTransit(e.target.value)} placeholder="Transit days" className="font-mono text-xs h-8" />
              <Button size="sm" className="font-mono text-xs h-8" onClick={placeBid} disabled={placing}>{placing ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Bid'}</Button>
            </div>
            <Input value={bidNote} onChange={(e) => setBidNote(e.target.value)} placeholder="Note (routing, carrier, conditions)" className="font-mono text-xs h-8" />
          </div>
        )}
        {isAgent && !isOwner && s.pricing_mode === 'listed' && (
          <p className="text-[11px] text-muted-foreground font-mono">This shipper listed a fixed price — contact them to accept the {s.currency} {s.listed_price?.toLocaleString()} rate.</p>
        )}

        {/* Owner sees bids */}
        {isOwner && (
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold text-foreground">Bids received ({bids.length})</p>
            {bids.length === 0 && <p className="text-[11px] text-muted-foreground font-mono">No bids yet.</p>}
            {bids.sort((a, b) => a.price - b.price).map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-md border border-border p-2.5">
                <div>
                  <span className="font-mono text-xs font-semibold text-foreground">{b.agent_name}</span>
                  <span className="text-[10px] text-muted-foreground block">{b.transit_days ? `${b.transit_days} days transit` : 'transit n/a'}{b.note ? ` · ${b.note}` : ''}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-foreground">{b.currency} {b.price.toLocaleString()}</span>
                  {b.status === 'accepted' ? (
                    <Badge className="font-mono text-[9px] bg-primary/15 text-primary border-primary/30">Awarded</Badge>
                  ) : s.status !== 'awarded' && (
                    <Button size="icon" variant="outline" className="h-7 w-7 text-primary" onClick={() => accept(b)}><Check className="w-3.5 h-3.5" /></Button>
                  )}
                </div>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="font-mono text-[11px] text-muted-foreground hover:text-destructive gap-1" onClick={removeShipment}>
              <Trash2 className="w-3 h-3" /> Remove shipment
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================ My bids (agent) ============================
function MyBids({ bids, shipments }: { bids: Bid[]; shipments: Shipment[] }) {
  const byId = useMemo(() => new Map(shipments.map((s) => [s.id, s])), [shipments]);
  if (bids.length === 0) {
    return <Card className="border-border"><CardContent className="py-10 text-center"><p className="font-mono text-sm text-muted-foreground">You haven't placed any bids yet.</p></CardContent></Card>;
  }
  return (
    <div className="space-y-3">
      {bids.map((b) => {
        const s = byId.get(b.shipment_id);
        return (
          <Card key={b.id} className="border-border">
            <CardContent className="py-3 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-semibold text-foreground">{s?.title ?? 'Shipment'}</span>
                <span className="text-[10px] text-muted-foreground block font-mono">{s ? `${s.origin} → ${s.destination}` : ''}{b.transit_days ? ` · ${b.transit_days}d` : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-foreground">{b.currency} {b.price.toLocaleString()}</span>
                <Badge variant={b.status === 'accepted' ? 'default' : 'outline'} className="font-mono text-[9px]">{b.status}</Badge>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
