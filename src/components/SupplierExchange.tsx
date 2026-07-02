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
import {
  Loader2, Plus, Trash2, Package, Lock, Upload, Link2, Percent, Save, Tag, Building2, DollarSign,
} from 'lucide-react';
import {
  EQUIPMENT_CATEGORIES, EQUIPMENT_UNITS, EQUIPMENT_CURRENCIES, parseEquipmentCsv, lookupHsCode,
} from '@/lib/dc-marketplace';
import { FileText, Download } from 'lucide-react';

interface EquipmentItem {
  id: string;
  provider_id: string | null;
  created_by: string;
  name: string;
  category: string | null;
  sku: string | null;
  unit: string | null;
  currency: string;
  list_price: number;
  lead_time_weeks: number | null;
  source_url: string | null;
  description: string | null;
  datasheet_path: string | null;
  datasheet_name: string | null;
  hs_code: string | null;
}

interface Discount {
  id: string;
  supplier_provider_id: string | null;
  turnkey_provider_id: string;
  created_by: string;
  discount_percent: number;
  note: string | null;
}

interface ProviderLite {
  id: string;
  created_by: string;
  company_name: string;
  provider_type: string;
}

// Generate a short-lived signed URL and open a datasheet in a new tab.
async function openDatasheet(path: string | null) {
  if (!path) return;
  const { data, error } = await supabase.storage.from('datasheets').createSignedUrl(path, 120);
  if (error || !data?.signedUrl) { toast.error('Could not open datasheet (access restricted)'); return; }
  window.open(data.signedUrl, '_blank', 'noopener');
}

export default function SupplierExchange({
  userId,
  providers = [],
  isTurnkeyViewer = false,
}: {
  userId?: string;
  providers?: ProviderLite[];
  isTurnkeyViewer?: boolean;
}) {
  const queryClient = useQueryClient();

  const mySupplier = useMemo(
    () => providers.find((p) => p.created_by === userId && p.provider_type === 'specialist'),
    [providers, userId],
  );
  const myTurnkey = useMemo(
    () => providers.find((p) => p.created_by === userId && p.provider_type === 'turnkey'),
    [providers, userId],
  );
  const turnkeyBuilders = useMemo(
    () => providers.filter((p) => p.provider_type === 'turnkey'),
    [providers],
  );

  const { data: items = [], isLoading: loadingItems } = useQuery({
    queryKey: ['dc_equipment_items'],
    queryFn: async () => {
      const { data, error } = await supabase.from('dc_equipment_items').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as EquipmentItem[];
    },
    enabled: !!(mySupplier || isTurnkeyViewer),
  });

  const { data: discounts = [] } = useQuery({
    queryKey: ['dc_supplier_discounts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('dc_supplier_discounts').select('*');
      if (error) throw error;
      return data as Discount[];
    },
    enabled: !!(mySupplier || isTurnkeyViewer),
  });

  // -------- Neither a supplier nor a turnkey builder: locked --------
  if (!mySupplier && !isTurnkeyViewer) {
    return (
      <Card className="border-border">
        <CardContent className="py-12 text-center space-y-3">
          <Lock className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="font-mono text-sm text-foreground">Supplier Pricing Exchange</p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Equipment price lists are private. Register a <strong>specialist supplier</strong> company to publish your
            price list, or a <strong>turnkey data center builder</strong> company to browse supplier pricing.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {mySupplier && (
        <SupplierEditor
          userId={userId!}
          supplier={mySupplier}
          items={items.filter((i) => i.created_by === userId)}
          discounts={discounts.filter((d) => d.created_by === userId)}
          turnkeyBuilders={turnkeyBuilders}
          loading={loadingItems}
          onChange={() => {
            queryClient.invalidateQueries({ queryKey: ['dc_equipment_items'] });
            queryClient.invalidateQueries({ queryKey: ['dc_supplier_discounts'] });
          }}
        />
      )}

      {isTurnkeyViewer && myTurnkey && (
        <BuyerView items={items} discounts={discounts} myTurnkeyId={myTurnkey.id} providers={providers} />
      )}
    </div>
  );
}

// ============================ Supplier side ============================
function SupplierEditor({
  userId, supplier, items, discounts, turnkeyBuilders, loading, onChange,
}: {
  userId: string;
  supplier: ProviderLite;
  items: EquipmentItem[];
  discounts: Discount[];
  turnkeyBuilders: ProviderLite[];
  loading: boolean;
  onChange: () => void;
}) {
  const blank = { name: '', category: '', sku: '', unit: 'each', currency: 'USD', list_price: '', lead_time_weeks: '', source_url: '', description: '', hs_code: '' };
  const [form, setForm] = useState({ ...blank });
  const [saving, setSaving] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [datasheet, setDatasheet] = useState<File | null>(null);

  // Auto-suggest an HS (customs) code from the item name/category.
  const onNameOrCat = (patch: Partial<typeof form>) => {
    setForm((f) => {
      const next = { ...f, ...patch };
      if (!next.hs_code) {
        const hit = lookupHsCode(`${next.name} ${next.category}`);
        if (hit) next.hs_code = hit.hsCode;
      }
      return next;
    });
  };

  const addItem = async () => {
    if (!form.name.trim()) { toast.error('Give the item a name'); return; }
    setSaving(true);
    let datasheet_path: string | null = null;
    let datasheet_name: string | null = null;
    if (datasheet) {
      const safe = datasheet.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${userId}/${crypto.randomUUID()}-${safe}`;
      const { error: upErr } = await supabase.storage.from('datasheets').upload(path, datasheet);
      if (upErr) { setSaving(false); toast.error(`Datasheet upload failed: ${upErr.message}`); return; }
      datasheet_path = path;
      datasheet_name = datasheet.name;
    }
    const { error } = await supabase.from('dc_equipment_items').insert({
      provider_id: supplier.id,
      created_by: userId,
      name: form.name.trim(),
      category: form.category || null,
      sku: form.sku || null,
      unit: form.unit || null,
      currency: form.currency || 'USD',
      list_price: parseFloat(form.list_price) || 0,
      lead_time_weeks: form.lead_time_weeks ? parseInt(form.lead_time_weeks) : null,
      source_url: form.source_url || null,
      description: form.description || null,
      hs_code: form.hs_code || null,
      datasheet_path,
      datasheet_name,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setForm({ ...blank });
    setDatasheet(null);
    toast.success('Item added to your price list');
    onChange();
  };


  const removeItem = async (id: string) => {
    const { error } = await supabase.from('dc_equipment_items').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    onChange();
  };

  const bulkInsert = async (rows: ReturnType<typeof parseEquipmentCsv>) => {
    if (!rows.length) { toast.error('No rows found — check the file/URL has a header row and price column'); return; }
    const payload = rows.slice(0, 500).map((r) => ({
      provider_id: supplier.id,
      created_by: userId,
      name: r.name,
      category: r.category || null,
      sku: r.sku || null,
      unit: r.unit || 'each',
      currency: (r.currency || 'USD').toUpperCase(),
      list_price: r.list_price || 0,
      lead_time_weeks: r.lead_time_weeks ?? null,
      source_url: r.source_url || null,
      description: r.description || null,
    }));
    const { error } = await supabase.from('dc_equipment_items').insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(`Imported ${payload.length} items`);
    onChange();
  };

  const onCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      await bulkInsert(parseEquipmentCsv(text));
    } catch (err: any) { toast.error(err.message || 'Failed to read file'); }
    setImporting(false);
    e.target.value = '';
  };

  const onUrlImport = async () => {
    if (!importUrl.trim()) return;
    setImporting(true);
    try {
      const res = await fetch(importUrl.trim());
      if (!res.ok) throw new Error(`Source returned ${res.status}`);
      const ct = res.headers.get('content-type') || '';
      let rows: ReturnType<typeof parseEquipmentCsv> = [];
      if (ct.includes('json') || importUrl.trim().endsWith('.json')) {
        const json = await res.json();
        const arr = Array.isArray(json) ? json : json.items || json.data || [];
        rows = arr.map((o: any) => ({
          name: o.name || o.item || o.product || '',
          category: o.category || o.type,
          sku: o.sku || o.code,
          unit: o.unit,
          currency: o.currency,
          list_price: parseFloat(String(o.price ?? o.list_price ?? o.cost ?? 0).replace(/[^0-9.\-]/g, '')) || 0,
          lead_time_weeks: o.lead_time_weeks ? parseInt(o.lead_time_weeks) : undefined,
          source_url: o.source_url || o.url,
          description: o.description || o.notes,
        })).filter((r: any) => r.name);
      } else {
        rows = parseEquipmentCsv(await res.text());
      }
      await bulkInsert(rows);
      setImportUrl('');
    } catch (err: any) {
      toast.error(err.message?.includes('Failed to fetch')
        ? 'Could not fetch that URL (the source may block cross-origin requests). Try a CSV file upload instead.'
        : err.message || 'Import failed');
    }
    setImporting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-mono text-lg font-bold text-foreground flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" /> Developer · Equipment Price List
        </h2>
        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
          <Lock className="w-3 h-3" /> Visible only to turnkey data center builders — never to operators or other specialist suppliers.
        </p>
      </div>

      {/* Import row */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-mono text-sm flex items-center gap-2"><Upload className="w-4 h-4 text-primary" /> Import price list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <Label className="font-mono text-xs text-muted-foreground">CSV file</Label>
              <div className="mt-1">
                <label className="cursor-pointer">
                  <Button variant="outline" size="sm" className="font-mono text-xs gap-2" asChild disabled={importing}>
                    <span>{importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} Upload CSV</span>
                  </Button>
                  <input type="file" accept=".csv,text/csv" className="hidden" onChange={onCsvFile} />
                </label>
              </div>
            </div>
            <div className="flex-1 min-w-[240px]">
              <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1"><Link2 className="w-3 h-3" /> From external URL (CSV or JSON)</Label>
              <div className="flex gap-2 mt-1">
                <Input value={importUrl} onChange={(e) => setImportUrl(e.target.value)} placeholder="https://…/pricelist.csv" className="font-mono text-xs h-9" />
                <Button size="sm" variant="secondary" className="font-mono text-xs" onClick={onUrlImport} disabled={importing || !importUrl.trim()}>
                  {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Pull'}
                </Button>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground font-mono">
            Expected columns: name, category, sku, unit, currency, price, lead time, url, notes. Extra columns are ignored.
          </p>
        </CardContent>
      </Card>

      {/* Manual add */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-mono text-sm flex items-center gap-2"><Plus className="w-4 h-4 text-primary" /> Add an item</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Item name *</Label>
              <Input value={form.name} onChange={(e) => onNameOrCat({ name: e.target.value })} className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Category</Label>
              <Select value={form.category} onValueChange={(v) => onNameOrCat({ category: v })}>
                <SelectTrigger className="font-mono text-xs h-9"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{EQUIPMENT_CATEGORIES.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">SKU / part no.</Label>
              <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">List price</Label>
              <Input type="number" value={form.list_price} onChange={(e) => setForm({ ...form, list_price: e.target.value })} className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Currency</Label>
              <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                <SelectContent>{EQUIPMENT_CURRENCIES.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Unit</Label>
              <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
                <SelectTrigger className="font-mono text-xs h-9"><SelectValue /></SelectTrigger>
                <SelectContent>{EQUIPMENT_UNITS.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">Lead time (weeks)</Label>
              <Input type="number" value={form.lead_time_weeks} onChange={(e) => setForm({ ...form, lead_time_weeks: e.target.value })} className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1">
              <Label className="font-mono text-xs text-muted-foreground">HS code (auto)</Label>
              <Input value={form.hs_code} onChange={(e) => setForm({ ...form, hs_code: e.target.value })} placeholder="e.g. 8504.40" className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1 lg:col-span-2">
              <Label className="font-mono text-xs text-muted-foreground">Source URL (optional)</Label>
              <Input value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} className="font-mono text-xs h-9" />
            </div>
            <div className="space-y-1 lg:col-span-3">
              <Label className="font-mono text-xs text-muted-foreground flex items-center gap-1"><FileText className="w-3 h-3" /> Datasheet (PDF/doc — visible to turnkey builders only)</Label>
              <Input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                onChange={(e) => setDatasheet(e.target.files?.[0] ?? null)}
                className="font-mono text-xs h-9 file:text-xs file:mr-2" />
              {datasheet && <p className="text-[10px] text-muted-foreground font-mono">Attached: {datasheet.name}</p>}
            </div>
            <div className="space-y-1 lg:col-span-3">
              <Label className="font-mono text-xs text-muted-foreground">Notes</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="font-mono text-xs" rows={2} />
            </div>
          </div>
          <Button size="sm" className="font-mono text-xs gap-2 mt-4" onClick={addItem} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />} Add item
          </Button>
        </CardContent>
      </Card>

      {/* Current list */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="font-mono text-sm flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> Your price list ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>
          ) : items.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-8 font-mono">No items yet. Add one above or import a CSV.</p>
          ) : (
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.id} className="flex items-center gap-3 rounded-md border border-border p-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-foreground truncate">{it.name}</span>
                      {it.category && <Badge variant="outline" className="text-[9px] font-mono">{it.category}</Badge>}
                      {it.sku && <span className="text-[10px] text-muted-foreground font-mono">#{it.sku}</span>}
                      {it.hs_code && <Badge variant="secondary" className="text-[9px] font-mono">HS {it.hs_code}</Badge>}
                      {it.datasheet_path && (
                        <button onClick={() => openDatasheet(it.datasheet_path)} className="inline-flex items-center gap-1 text-[10px] font-mono text-primary hover:underline">
                          <FileText className="w-3 h-3" /> datasheet
                        </button>
                      )}
                    </div>
                    {it.description && <p className="text-[11px] text-muted-foreground truncate mt-0.5">{it.description}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-sm font-bold text-foreground">{it.currency} {it.list_price.toLocaleString()}</span>
                    <span className="text-[10px] text-muted-foreground block">{it.unit}{it.lead_time_weeks ? ` · ${it.lead_time_weeks}w` : ''}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeItem(it.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <DiscountManager userId={userId} supplier={supplier} discounts={discounts} turnkeyBuilders={turnkeyBuilders} onChange={onChange} />
    </div>
  );
}

// ============================ Discount manager ============================
function DiscountManager({
  userId, supplier, discounts, turnkeyBuilders, onChange,
}: {
  userId: string;
  supplier: ProviderLite;
  discounts: Discount[];
  turnkeyBuilders: ProviderLite[];
  onChange: () => void;
}) {
  const [selected, setSelected] = useState('');
  const [pct, setPct] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const byId = new Map(turnkeyBuilders.map((t) => [t.id, t]));

  const grant = async () => {
    if (!selected) { toast.error('Choose a turnkey builder'); return; }
    const value = parseFloat(pct);
    if (isNaN(value) || value < 0 || value > 100) { toast.error('Enter a discount between 0 and 100'); return; }
    setSaving(true);
    const { error } = await supabase.from('dc_supplier_discounts').upsert({
      supplier_provider_id: supplier.id,
      turnkey_provider_id: selected,
      created_by: userId,
      discount_percent: value,
      note: note || null,
    }, { onConflict: 'created_by,turnkey_provider_id' });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    setSelected(''); setPct(''); setNote('');
    toast.success('Discount saved');
    onChange();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('dc_supplier_discounts').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    onChange();
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="font-mono text-sm flex items-center gap-2"><Percent className="w-4 h-4 text-primary" /> Discounts to turnkey builders</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-[11px] text-muted-foreground font-mono">
          Choose which turnkey builders receive preferential pricing. Each builder only sees the discount you grant them, applied across your whole price list.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px] space-y-1">
            <Label className="font-mono text-xs text-muted-foreground">Turnkey builder</Label>
            <Select value={selected} onValueChange={setSelected}>
              <SelectTrigger className="font-mono text-xs h-9"><SelectValue placeholder="Select builder" /></SelectTrigger>
              <SelectContent>
                {turnkeyBuilders.length === 0
                  ? <div className="px-2 py-1.5 text-xs text-muted-foreground font-mono">No turnkey builders registered yet</div>
                  : turnkeyBuilders.map((t) => <SelectItem key={t.id} value={t.id} className="text-xs">{t.company_name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-28 space-y-1">
            <Label className="font-mono text-xs text-muted-foreground">Discount %</Label>
            <Input type="number" value={pct} onChange={(e) => setPct(e.target.value)} className="font-mono text-xs h-9" />
          </div>
          <div className="flex-1 min-w-[160px] space-y-1">
            <Label className="font-mono text-xs text-muted-foreground">Note (optional)</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} className="font-mono text-xs h-9" />
          </div>
          <Button size="sm" className="font-mono text-xs gap-2" onClick={grant} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Grant
          </Button>
        </div>

        {discounts.length > 0 && (
          <div className="space-y-2 pt-2">
            {discounts.map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-md border border-border p-2.5">
                <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="font-mono text-xs text-foreground flex-1 truncate">{byId.get(d.turnkey_provider_id)?.company_name ?? 'Unknown builder'}</span>
                {d.note && <span className="text-[10px] text-muted-foreground truncate max-w-[160px]">{d.note}</span>}
                <Badge className="font-mono text-[10px] bg-primary/15 text-primary border-primary/30">{d.discount_percent}% off</Badge>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => remove(d.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================ Turnkey buyer view ============================
function BuyerView({
  items, discounts, myTurnkeyId, providers,
}: {
  items: EquipmentItem[];
  discounts: Discount[];
  myTurnkeyId: string;
  providers: ProviderLite[];
}) {
  const [search, setSearch] = useState('');
  const supplierName = (createdBy: string, providerId: string | null) =>
    providers.find((p) => p.id === providerId)?.company_name
    ?? providers.find((p) => p.created_by === createdBy && p.provider_type === 'specialist')?.company_name
    ?? 'Supplier';

  // Discount granted to me, keyed by supplier user id.
  const myDiscounts = useMemo(() => {
    const m = new Map<string, number>();
    discounts.filter((d) => d.turnkey_provider_id === myTurnkeyId).forEach((d) => m.set(d.created_by, d.discount_percent));
    return m;
  }, [discounts, myTurnkeyId]);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter((i) => !q || i.name.toLowerCase().includes(q) || (i.category ?? '').toLowerCase().includes(q) || (i.sku ?? '').toLowerCase().includes(q));
    const groups = new Map<string, EquipmentItem[]>();
    filtered.forEach((i) => {
      const key = i.created_by;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(i);
    });
    return Array.from(groups.entries());
  }, [items, search]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-mono text-lg font-bold text-foreground flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary" /> Supplier Equipment Pricing
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Live equipment price lists from specialist suppliers — including any preferential discount granted to your build company. Use it to build accurate project prices.
        </p>
      </div>

      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items, categories, SKUs…" className="font-mono text-xs h-9 max-w-sm" />

      {grouped.length === 0 ? (
        <p className="text-center text-xs text-muted-foreground py-10 font-mono">No supplier equipment published yet.</p>
      ) : (
        grouped.map(([supplierUser, list]) => {
          const disc = myDiscounts.get(supplierUser) ?? 0;
          return (
            <Card key={supplierUser} className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" /> {supplierName(supplierUser, list[0].provider_id)}
                  {disc > 0 && <Badge className="font-mono text-[10px] bg-primary/15 text-primary border-primary/30 ml-1">Your discount: {disc}%</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {list.map((it) => {
                    const net = it.list_price * (1 - disc / 100);
                    return (
                      <div key={it.id} className="flex items-center gap-3 rounded-md border border-border p-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-semibold text-foreground truncate">{it.name}</span>
                            {it.category && <Badge variant="outline" className="text-[9px] font-mono">{it.category}</Badge>}
                            {it.sku && <span className="text-[10px] text-muted-foreground font-mono">#{it.sku}</span>}
                            {it.hs_code && <Badge variant="secondary" className="text-[9px] font-mono">HS {it.hs_code}</Badge>}
                            {it.datasheet_path && (
                              <button onClick={() => openDatasheet(it.datasheet_path)} className="inline-flex items-center gap-1 text-[10px] font-mono text-primary hover:underline">
                                <Download className="w-3 h-3" /> {it.datasheet_name || 'datasheet'}
                              </button>
                            )}
                          </div>
                          {it.description && <p className="text-[11px] text-muted-foreground truncate mt-0.5">{it.description}</p>}
                        </div>
                        <div className="text-right shrink-0">
                          {disc > 0 ? (
                            <>
                              <span className="font-mono text-sm font-bold text-primary">{it.currency} {net.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                              <span className="text-[10px] text-muted-foreground block line-through">{it.currency} {it.list_price.toLocaleString()}</span>
                            </>
                          ) : (
                            <span className="font-mono text-sm font-bold text-foreground">{it.currency} {it.list_price.toLocaleString()}</span>
                          )}
                          <span className="text-[10px] text-muted-foreground block">{it.unit}{it.lead_time_weeks ? ` · ${it.lead_time_weeks}w lead` : ''}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
