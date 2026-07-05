import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import {
  GraduationCap, Loader2, Plus, ExternalLink, Mail, Phone, MapPin, Globe2,
  BookOpen, Trash2, X, Award, CheckCircle2, Pencil,
} from 'lucide-react';

const ORG_TYPES = [
  'Certification Body',
  'Training Academy',
  'OEM / Equipment Vendor',
  'University / Institution',
  'Consultancy / Trainer',
  'Industry Association',
] as const;

const FOCUS_OPTIONS = [
  'Data Center Design', 'TIA-942', 'Uptime Institute', 'Critical Power / Electrical',
  'Cooling / Mechanical', 'Commissioning', 'Operations & Maintenance', 'Energy Efficiency',
  'Cabling & Connectivity', 'Fire & Safety', 'Auditing & Compliance', 'Networking',
  'Cloud & Virtualization', 'Sustainability', 'Health & Safety',
];

const REGIONS = ['Africa', 'Europe', 'North America', 'South America', 'Asia', 'Oceania', 'Middle East', 'Global / Online'];

// Curated genuinely free, data-center-related courses surfaced to every learner.
const FREE_COURSES = [
  { title: 'Introduction to Data Centers', provider: 'Cisco Networking Academy', topic: 'Data Center Fundamentals', link: 'https://www.netacad.com/' },
  { title: 'Data Center Fundamentals', provider: 'AWS Skill Builder', topic: 'Cloud & Infrastructure', link: 'https://skillbuilder.aws/' },
  { title: 'Sustainable Data Centers', provider: 'Open University / OpenLearn', topic: 'Energy Efficiency', link: 'https://www.open.edu/openlearn/' },
  { title: 'Data Center Cooling Basics', provider: 'Schneider Electric — Energy University', topic: 'Cooling / Mechanical', link: 'https://www.se.com/ww/en/work/services/training/energy-university.jsp' },
  { title: 'Critical Power & UPS Fundamentals', provider: 'Schneider Electric — Energy University', topic: 'Critical Power / Electrical', link: 'https://www.se.com/ww/en/work/services/training/energy-university.jsp' },
  { title: 'Structured Cabling Foundations', provider: 'CommScope Infrastructure Academy', topic: 'Cabling & Connectivity', link: 'https://www.commscope.com/training/' },
];

interface ProgramItem {
  title: string;
  certification: string;
  format: string;
  level: string;
  duration: string;
  price: string;
  link: string;
}

interface AcademyListing {
  id: string;
  user_id: string;
  org_name: string;
  org_type: string;
  description: string | null;
  website: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  country: string | null;
  region: string | null;
  logo_url: string | null;
  focus_areas: string[];
  programs: ProgramItem[];
  verified: boolean;
}

const emptyProgram = (): ProgramItem => ({
  title: '', certification: '', format: 'Online / Self-paced', level: 'Foundation',
  duration: '', price: 'Free', link: '',
});

const emptyForm = () => ({
  org_name: '', org_type: ORG_TYPES[1] as string, description: '', website: '',
  contact_email: '', contact_phone: '', country: '', region: REGIONS[7],
  focus_areas: [] as string[], programs: [emptyProgram()] as ProgramItem[],
});

export default function AcademyDirectory({ userId }: { userId?: string }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['dc_academy_listings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_academy_listings')
        .select('id,user_id,org_name,org_type,description,website,country,region,logo_url,focus_areas,programs,verified,created_at,updated_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      // Contact details are column-protected; owners fetch their own via RPC.
      const { data: contacts } = await supabase.rpc('get_academy_contacts');
      const contactMap = new Map(
        ((contacts ?? []) as { id: string; contact_email: string | null; contact_phone: string | null }[])
          .map((c) => [c.id, c]),
      );
      return (data ?? []).map((d: any) => ({
        ...d,
        contact_email: contactMap.get(d.id)?.contact_email ?? null,
        contact_phone: contactMap.get(d.id)?.contact_phone ?? null,
        focus_areas: d.focus_areas ?? [],
        programs: Array.isArray(d.programs) ? d.programs : [],
      })) as AcademyListing[];
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['dc_academy_listings'] });

  const isFreePrice = (price: string) => /free|gratis|no cost|0\b/i.test((price || '').trim());

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((l) => {
      if (typeFilter !== 'all' && l.org_type !== typeFilter) return false;
      if (regionFilter !== 'all' && l.region !== regionFilter) return false;
      if (priceFilter === 'free' && !(l.programs ?? []).some((p) => isFreePrice(p.price))) return false;
      if (priceFilter === 'paid' && !(l.programs ?? []).some((p) => !isFreePrice(p.price))) return false;
      if (!q) return true;
      const hay = [
        l.org_name, l.org_type, l.description, l.country, l.region,
        ...(l.focus_areas ?? []),
        ...(l.programs ?? []).flatMap((p) => [p.title, p.certification]),
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [listings, search, typeFilter, regionFilter, priceFilter]);

  const showFreeCourses = priceFilter !== 'paid' && (() => {
    const q = search.trim().toLowerCase();
    return !q || FREE_COURSES.some((c) => `${c.title} ${c.provider} ${c.topic}`.toLowerCase().includes(q));
  })();
  const visibleFreeCourses = FREE_COURSES.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || `${c.title} ${c.provider} ${c.topic}`.toLowerCase().includes(q);
  });

  const openCreate = () => {
    if (!userId) { toast.error('Please sign in to list your academy'); return; }
    setEditingId(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (l: AcademyListing) => {
    setEditingId(l.id);
    setForm({
      org_name: l.org_name, org_type: l.org_type, description: l.description ?? '',
      website: l.website ?? '', contact_email: l.contact_email ?? '', contact_phone: l.contact_phone ?? '',
      country: l.country ?? '', region: l.region ?? REGIONS[7],
      focus_areas: l.focus_areas ?? [], programs: l.programs?.length ? l.programs : [emptyProgram()],
    });
    setDialogOpen(true);
  };

  const toggleFocus = (f: string) => {
    setForm((s) => ({
      ...s,
      focus_areas: s.focus_areas.includes(f) ? s.focus_areas.filter((x) => x !== f) : [...s.focus_areas, f],
    }));
  };

  const updateProgram = (i: number, key: keyof ProgramItem, val: string) => {
    setForm((s) => ({ ...s, programs: s.programs.map((p, idx) => idx === i ? { ...p, [key]: val } : p) }));
  };
  const addProgram = () => setForm((s) => ({ ...s, programs: [...s.programs, emptyProgram()] }));
  const removeProgram = (i: number) => setForm((s) => ({ ...s, programs: s.programs.filter((_, idx) => idx !== i) }));

  const save = async () => {
    if (!userId) { toast.error('Please sign in'); return; }
    if (!form.org_name.trim()) { toast.error('Organisation name is required'); return; }
    setSaving(true);
    const programs = form.programs.filter((p) => p.title.trim());
    const payload = {
      user_id: userId,
      org_name: form.org_name.trim(),
      org_type: form.org_type,
      description: form.description.trim() || null,
      website: form.website.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      country: form.country.trim() || null,
      region: form.region,
      focus_areas: form.focus_areas,
      programs: programs as unknown as any,
    };
    const { error } = editingId
      ? await supabase.from('dc_academy_listings').update(payload).eq('id', editingId)
      : await supabase.from('dc_academy_listings').insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editingId ? 'Listing updated' : 'Your academy is now listed 🎓');
    setDialogOpen(false);
    refresh();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('dc_academy_listings').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Listing removed');
    refresh();
  };

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-2xl">
              <CardTitle className="flex items-center gap-2 text-xl">
                <GraduationCap className="w-5 h-5 text-primary" /> CAROT Academy — Training & Certification Directory
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                The home of data center education. Certification bodies (like EPI), training academies,
                universities and OEMs partner with CAROT and list their programs <span className="text-foreground font-medium">free of charge</span> —
                there is no listing or partnership fee. Learners enrol directly with the provider; most courses
                are paid, and genuinely free courses are highlighted below.
              </p>
            </div>
            <Button onClick={openCreate} className="gap-2">
              <Plus className="w-4 h-4" /> List your academy — free partnership
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-4 mb-5">
            <Input placeholder="Search programs, certifications, providers…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger><SelectValue placeholder="All provider types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All provider types</SelectItem>
                {ORG_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger><SelectValue placeholder="All regions" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All regions</SelectItem>
                {REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger><SelectValue placeholder="Free & paid" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Free & paid courses</SelectItem>
                <SelectItem value="free">Free courses only</SelectItem>
                <SelectItem value="paid">Paid courses only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {showFreeCourses && visibleFreeCourses.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="gap-1"><BookOpen className="w-3 h-3" /> Free courses</Badge>
                <span className="text-xs text-muted-foreground">Curated, genuinely free data center training — no enrolment fee.</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {visibleFreeCourses.map((c) => (
                  <a
                    key={c.title + c.provider}
                    href={c.link}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-border p-3 text-sm hover:bg-accent transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-foreground">{c.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-primary shrink-0" />
                    </div>
                    <span className="block text-xs text-muted-foreground mt-0.5">{c.provider}</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      <Badge variant="secondary" className="text-[10px]">Free</Badge>
                      <Badge variant="outline" className="text-[10px]">{c.topic}</Badge>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading directory…
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p className="font-medium text-foreground">No academies listed yet</p>
              <p className="text-sm">Be the first — listing your training programs and certifications is free.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  isOwner={l.user_id === userId}
                  onEdit={() => openEdit(l)}
                  onDelete={() => remove(l.id)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit your listing' : 'List your academy — free partnership'}</DialogTitle>
            {!editingId && (
              <p className="text-sm text-muted-foreground">
                Listing on CAROT is free for academy houses — no listing or partnership fee. Set each course price
                below (use “Free” for no-cost courses); learners enrol and pay you directly.
              </p>
            )}
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Organisation name *</Label>
                <Input value={form.org_name} onChange={(e) => setForm((s) => ({ ...s, org_name: e.target.value }))} placeholder="e.g. EPI, Schneider University" />
              </div>
              <div className="space-y-1.5">
                <Label>Provider type</Label>
                <Select value={form.org_type} onValueChange={(v) => setForm((s) => ({ ...s, org_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ORG_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>About your academy</Label>
              <Textarea value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} placeholder="What you teach and who it's for…" rows={3} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Website</Label>
                <Input value={form.website} onChange={(e) => setForm((s) => ({ ...s, website: e.target.value }))} placeholder="https://" />
              </div>
              <div className="space-y-1.5">
                <Label>Contact email</Label>
                <Input value={form.contact_email} onChange={(e) => setForm((s) => ({ ...s, contact_email: e.target.value }))} placeholder="training@…" />
              </div>
              <div className="space-y-1.5">
                <Label>Contact phone</Label>
                <Input value={form.contact_phone} onChange={(e) => setForm((s) => ({ ...s, contact_phone: e.target.value }))} placeholder="+27 …" />
              </div>
              <div className="space-y-1.5">
                <Label>Country</Label>
                <Input value={form.country} onChange={(e) => setForm((s) => ({ ...s, country: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Region</Label>
                <Select value={form.region} onValueChange={(v) => setForm((s) => ({ ...s, region: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Focus areas</Label>
              <div className="flex flex-wrap gap-1.5">
                {FOCUS_OPTIONS.map((f) => (
                  <Badge
                    key={f}
                    variant={form.focus_areas.includes(f) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleFocus(f)}
                  >
                    {f}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Programs & courses</Label>
                <Button type="button" variant="outline" size="sm" onClick={addProgram} className="gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add program
                </Button>
              </div>
              {form.programs.map((p, i) => (
                <div key={i} className="rounded-md border border-border p-3 space-y-2 relative">
                  {form.programs.length > 1 && (
                    <button type="button" onClick={() => removeProgram(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <Input value={p.title} onChange={(e) => updateProgram(i, 'title', e.target.value)} placeholder="Program / course title" />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input value={p.certification} onChange={(e) => updateProgram(i, 'certification', e.target.value)} placeholder="Certification awarded (e.g. CDCP)" />
                    <Select value={p.format} onValueChange={(v) => updateProgram(i, 'format', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Online / Self-paced', 'Live Online', 'In-person', 'Hybrid'].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={p.level} onValueChange={(v) => updateProgram(i, 'level', v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Foundation', 'Intermediate', 'Advanced', 'Expert / Specialist'].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Input value={p.duration} onChange={(e) => updateProgram(i, 'duration', e.target.value)} placeholder="Duration (e.g. 3 days)" />
                    <Input value={p.price} onChange={(e) => updateProgram(i, 'price', e.target.value)} placeholder="Price (e.g. Free / $1,200)" />
                    <Input value={p.link} onChange={(e) => updateProgram(i, 'link', e.target.value)} placeholder="Enrolment link" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} {editingId ? 'Save changes' : 'Publish listing'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ListingCard({
  listing, isOwner, onEdit, onDelete,
}: {
  listing: AcademyListing;
  isOwner: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="border-border flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base leading-snug flex items-center gap-1.5">
              {listing.org_name}
              {listing.verified && <CheckCircle2 className="w-4 h-4 text-primary" />}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{listing.org_type}</p>
          </div>
          {isOwner && (
            <div className="flex gap-1 shrink-0">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onEdit}><Pencil className="w-3.5 h-3.5" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={onDelete}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          )}
        </div>
        {listing.description && <p className="text-sm text-muted-foreground mt-2">{listing.description}</p>}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
          {(listing.country || listing.region) && (
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {[listing.country, listing.region].filter(Boolean).join(', ')}</span>
          )}
          {listing.website && (
            <a href={listing.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary"><Globe2 className="w-3 h-3" /> Website <ExternalLink className="w-2.5 h-2.5" /></a>
          )}
          {listing.contact_email && (
            <a href={`mailto:${listing.contact_email}`} className="flex items-center gap-1 hover:text-primary"><Mail className="w-3 h-3" /> Email</a>
          )}
          {listing.contact_phone && (
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {listing.contact_phone}</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 flex-1">
        {listing.focus_areas?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {listing.focus_areas.map((f) => <Badge key={f} variant="secondary" className="text-[10px]">{f}</Badge>)}
          </div>
        )}
        {listing.programs?.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-foreground">Programs ({listing.programs.length})</p>
            {listing.programs.map((p, i) => (
              <div key={i} className="rounded-md border border-border p-2 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-foreground">{p.title}</span>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noreferrer" className="text-primary shrink-0"><ExternalLink className="w-3.5 h-3.5" /></a>
                  )}
                </div>
                {p.certification && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5"><Award className="w-3 h-3 text-primary" /> {p.certification}</span>
                )}
                <div className="flex flex-wrap gap-1 mt-1">
                  {[p.level, p.format, p.duration, p.price].filter(Boolean).map((x, idx) => (
                    <Badge key={idx} variant="outline" className="text-[10px]">{x}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
