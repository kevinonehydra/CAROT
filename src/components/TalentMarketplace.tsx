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
import { Loader2, Plus, UserRound, Trash2, Inbox, Trophy, MapPin, Plane, Wifi, ShieldCheck, Mail, Phone } from 'lucide-react';
import {
  CONTINENTS, STANDARDS_FAMILIARITY, DC_EXPERIENCE, AVAILABILITY_OPTIONS,
  TALENT_ROLES, TALENT_EXPERIENCE_LEVELS, TALENT_SKILLS, computeTalentScore,
} from '@/lib/dc-marketplace';

interface Talent {
  id: string;
  user_id: string;
  full_name: string;
  role: string;
  continent: string;
  country: string | null;
  experience_level: string | null;
  years_experience: number;
  skills: string[];
  certifications: string[];
  standards: string[];
  dc_experience: string[];
  availability: string | null;
  willing_to_relocate: boolean;
  remote_advisory: boolean;
  references_text: string | null;
  summary: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  verified: boolean;
  score: number;
}

export default function TalentMarketplace({ userId, userEmail }: { userId?: string; userEmail?: string | null }) {
  const queryClient = useQueryClient();
  const [filterRole, setFilterRole] = useState('all');
  const [filterContinent, setFilterContinent] = useState('all');
  const [filterRelocate, setFilterRelocate] = useState(false);
  const [filterRemote, setFilterRemote] = useState(false);
  const [search, setSearch] = useState('');

  const { data: talent = [], isLoading } = useQuery({
    queryKey: ['dc_talent'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_talent')
        .select('*')
        .order('score', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Talent[];
    },
  });

  const onChanged = () => queryClient.invalidateQueries({ queryKey: ['dc_talent'] });

  const filtered = talent.filter((t) => {
    if (filterRole !== 'all' && t.role !== filterRole) return false;
    if (filterContinent !== 'all' && t.continent !== filterContinent) return false;
    if (filterRelocate && !t.willing_to_relocate) return false;
    if (filterRemote && !t.remote_advisory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        t.full_name, t.role, t.country ?? '', t.summary ?? '',
        ...t.skills, ...t.certifications, ...t.standards, ...t.dc_experience,
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <UserRound className="w-5 h-5 text-primary" /> Skill & Talent Marketplace
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Individual data-center specialists — engineers, technicians, auditors and consultants —
                so smaller experts can participate without being a large company.
              </p>
            </div>
            <RegisterTalentDialog userId={userId} userEmail={userEmail} onChanged={onChanged} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4">
            <Input
              placeholder="Search skills, name, certifications…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[240px]"
            />
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-[210px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {TALENT_ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterContinent} onValueChange={setFilterContinent}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All regions</SelectItem>
                {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <Checkbox checked={filterRelocate} onCheckedChange={(v) => setFilterRelocate(!!v)} /> Willing to relocate
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <Checkbox checked={filterRemote} onCheckedChange={(v) => setFilterRemote(!!v)} /> Remote advisory
            </label>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading specialists…
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No specialists listed yet. Add your professional profile to get discovered.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((t) => (
                <TalentCard key={t.id} talent={t} isOwner={t.user_id === userId} onChanged={onChanged} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TalentCard({ talent, isOwner, onChanged }: { talent: Talent; isOwner: boolean; onChanged: () => void }) {
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    const { error } = await supabase.from('dc_talent').delete().eq('id', talent.id);
    setDeleting(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Profile removed');
    onChanged();
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base leading-snug flex items-center gap-1.5">
              {talent.full_name}
              {talent.verified && <ShieldCheck className="w-4 h-4 text-primary" />}
            </CardTitle>
            <p className="text-sm text-muted-foreground">{talent.role}</p>
          </div>
          <Badge variant="secondary" className="shrink-0 gap-1">
            <Trophy className="w-3 h-3" /> {talent.score}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
          <Badge variant="outline" className="gap-1"><MapPin className="w-3 h-3" />{talent.continent}{talent.country ? ` · ${talent.country}` : ''}</Badge>
          {talent.experience_level && <Badge variant="outline">{talent.experience_level}</Badge>}
          {talent.availability && <Badge variant="outline">{talent.availability}</Badge>}
          {talent.willing_to_relocate && <Badge variant="outline" className="gap-1"><Plane className="w-3 h-3" />Relocate</Badge>}
          {talent.remote_advisory && <Badge variant="outline" className="gap-1"><Wifi className="w-3 h-3" />Remote</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {talent.summary && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{talent.summary}</p>}
        {talent.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {talent.skills.map((s) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
          </div>
        )}
        {talent.certifications.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Certifications: </span>{talent.certifications.join(', ')}
          </div>
        )}
        {(talent.contact_email || talent.contact_phone) && (
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1">
            {talent.contact_email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{talent.contact_email}</span>}
            {talent.contact_phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{talent.contact_phone}</span>}
          </div>
        )}
        {isOwner && (
          <div className="pt-1">
            <Button variant="ghost" size="sm" onClick={remove} disabled={deleting} className="text-destructive gap-1">
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Remove
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RegisterTalentDialog({ userId, userEmail, onChanged }: { userId?: string; userEmail?: string | null; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const blank = {
    full_name: '', role: TALENT_ROLES[0] as string, continent: '', country: '',
    experience_level: '', years_experience: '', availability: '',
    certifications: '', references_text: '', summary: '',
    contact_email: userEmail ?? '', contact_phone: '',
  };
  const [form, setForm] = useState(blank);
  const [skills, setSkills] = useState<string[]>([]);
  const [standards, setStandards] = useState<string[]>([]);
  const [dcExp, setDcExp] = useState<string[]>([]);
  const [relocate, setRelocate] = useState(false);
  const [remote, setRemote] = useState(false);

  const toggle = (list: string[], setList: (v: string[]) => void, v: string) =>
    setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const submit = async () => {
    if (!userId) { toast.error('Please sign in'); return; }
    if (!form.full_name.trim()) { toast.error('Add your name'); return; }
    if (!form.continent) { toast.error('Select your region'); return; }
    const certifications = form.certifications.split(',').map((c) => c.trim()).filter(Boolean);
    const years = parseInt(form.years_experience, 10) || 0;
    const score = computeTalentScore({
      years_experience: years, experience_level: form.experience_level, skills, certifications,
      standards, dc_experience: dcExp, summary: form.summary, references_text: form.references_text,
    });
    setSaving(true);
    const { error } = await supabase.from('dc_talent').insert({
      user_id: userId,
      full_name: form.full_name.trim(),
      role: form.role,
      continent: form.continent,
      country: form.country.trim() || null,
      experience_level: form.experience_level || null,
      years_experience: years,
      skills,
      certifications,
      standards,
      dc_experience: dcExp,
      availability: form.availability || null,
      willing_to_relocate: relocate,
      remote_advisory: remote,
      references_text: form.references_text.trim() || null,
      summary: form.summary.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      score,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Profile added to the talent marketplace');
    setOpen(false);
    setForm(blank); setSkills([]); setStandards([]); setDcExp([]); setRelocate(false); setRemote(false);
    onChanged();
  };

  const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick}
      className={`text-xs rounded-full border px-2.5 py-1 transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-accent'}`}>
      {children}
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2"><Plus className="w-4 h-4" /> Add your profile</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>List yourself as a data-center specialist</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Full name</Label>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Your name" />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TALENT_ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Experience level</Label>
              <Select value={form.experience_level} onValueChange={(v) => setForm({ ...form, experience_level: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {TALENT_EXPERIENCE_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Years of experience</Label>
              <Input type="number" value={form.years_experience} onChange={(e) => setForm({ ...form, years_experience: e.target.value })} placeholder="e.g. 8" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Skills</Label>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto rounded-md border border-border p-2">
              {TALENT_SKILLS.map((s) => <Chip key={s} active={skills.includes(s)} onClick={() => toggle(skills, setSkills, s)}>{s}</Chip>)}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Standards familiarity</Label>
            <div className="flex flex-wrap gap-1.5 rounded-md border border-border p-2">
              {STANDARDS_FAMILIARITY.map((s) => <Chip key={s} active={standards.includes(s)} onClick={() => toggle(standards, setStandards, s)}>{s}</Chip>)}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Data-center experience</Label>
            <div className="flex flex-wrap gap-1.5 rounded-md border border-border p-2">
              {DC_EXPERIENCE.map((s) => <Chip key={s} active={dcExp.includes(s)} onClick={() => toggle(dcExp, setDcExp, s)}>{s}</Chip>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Availability</Label>
              <Select value={form.availability} onValueChange={(v) => setForm({ ...form, availability: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {AVAILABILITY_OPTIONS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={relocate} onCheckedChange={(v) => setRelocate(!!v)} /> Willing to relocate
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={remote} onCheckedChange={(v) => setRemote(!!v)} /> Remote advisory available
              </label>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Certifications</Label>
            <Input value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })}
              placeholder="Comma-separated, e.g. CDCP, ATD, PMP" />
          </div>
          <div className="space-y-1.5">
            <Label>Professional summary</Label>
            <Textarea rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Your specialisms, notable projects and what you bring to a build team." />
          </div>
          <div className="space-y-1.5">
            <Label>References</Label>
            <Textarea rows={2} value={form.references_text} onChange={(e) => setForm({ ...form, references_text: e.target.value })}
              placeholder="Verifiable references / project history (optional)." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Contact email</Label>
              <Input value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Contact phone</Label>
              <Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="+xx ..." />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add profile'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
