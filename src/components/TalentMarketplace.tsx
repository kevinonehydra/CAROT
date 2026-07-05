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
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import {
  Loader2, Plus, UserRound, Trash2, Inbox, Trophy, MapPin, Plane, Wifi, ShieldCheck,
  Mail, Phone, Lock, DollarSign, Pencil, Users, X, Gauge,
} from 'lucide-react';
import {
  CONTINENTS, STANDARDS_FAMILIARITY, DC_EXPERIENCE, AVAILABILITY_OPTIONS,
  TALENT_ROLES, TALENT_SKILLS, TALENT_LEVELS,
  TALENT_DISCIPLINES, NON_DC_SECTORS, computeCompetence,
} from '@/lib/dc-marketplace';

interface Talent {
  id: string;
  user_id: string;
  full_name: string;
  role: string;
  discipline: string | null;
  competence_level: string | null;
  continent: string;
  country: string | null;
  experience_level: string | null;
  years_experience: number;
  hourly_rate_usd: number | null;
  skills: string[];
  certifications: string[];
  standards: string[];
  dc_experience: string[];
  non_dc_sectors: string[];
  dc_experience_text: string | null;
  non_dc_experience_text: string | null;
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

interface DirectoryEntry {
  id: string;
  full_name: string;
  years_experience: number;
}

export default function TalentMarketplace({
  userId,
  userEmail,
  isTurnkeyViewer = false,
}: {
  userId?: string;
  userEmail?: string | null;
  isTurnkeyViewer?: boolean;
}) {
  const queryClient = useQueryClient();
  const [filterRole, setFilterRole] = useState('all');
  const [filterContinent, setFilterContinent] = useState('all');
  const [filterRelocate, setFilterRelocate] = useState(false);
  const [filterRemote, setFilterRemote] = useState(false);
  const [search, setSearch] = useState('');

  // Turnkey builders get the full profiles (with rate + CV). Everyone else gets
  // the limited directory: name + years of experience only.
  const { data: talent = [], isLoading: loadingFull } = useQuery({
    queryKey: ['dc_talent_full'],
    enabled: isTurnkeyViewer,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_talent')
        .select('*')
        .order('score', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Talent[];
    },
  });

  const { data: directory = [], isLoading: loadingDir } = useQuery({
    queryKey: ['dc_talent_directory'],
    enabled: !isTurnkeyViewer,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_talent')
        .select('id,full_name,years_experience')
        .order('years_experience', { ascending: false });
      if (error) throw error;
      return (data ?? []) as DirectoryEntry[];
    },
  });

  // The signed-in user's own full profile (owner can always read it via RLS).
  const { data: ownProfile } = useQuery({
    queryKey: ['dc_talent_own', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_talent')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      return (data as Talent) ?? null;
    },
  });

  const onChanged = () => {
    queryClient.invalidateQueries({ queryKey: ['dc_talent_full'] });
    queryClient.invalidateQueries({ queryKey: ['dc_talent_directory'] });
    queryClient.invalidateQueries({ queryKey: ['dc_talent_own', userId] });
  };

  const isLoading = isTurnkeyViewer ? loadingFull : loadingDir;

  const filteredFull = talent.filter((t) => {
    if (filterRole !== 'all' && t.role !== filterRole) return false;
    if (filterContinent !== 'all' && t.continent !== filterContinent) return false;
    if (filterRelocate && !t.willing_to_relocate) return false;
    if (filterRemote && !t.remote_advisory) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        t.full_name, t.role, t.discipline ?? '', t.country ?? '', t.summary ?? '',
        ...t.skills, ...t.certifications, ...t.standards, ...t.dc_experience,
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredDir = directory.filter((d) =>
    !search.trim() || d.full_name.toLowerCase().includes(search.toLowerCase()),
  );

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
                Individual data-center specialists — engineers, technicians and general labour across
                every discipline — with an in-app CV so they can be discovered and assembled into build teams.
              </p>
            </div>
            <RegisterTalentDialog userId={userId} userEmail={userEmail} existing={ownProfile ?? null} onChanged={onChanged} />
          </div>
        </CardHeader>
        <CardContent>
          {!isTurnkeyViewer && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
              <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
              <span>
                You are viewing the <strong>public directory</strong> — only names and years of experience are
                shown. Full CVs, competence ratings and hourly rates are reserved for verified turnkey data-center
                builders. Your own profile is always fully editable via <strong>Add / edit your CV</strong>.
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 mb-4">
            <Input
              placeholder={isTurnkeyViewer ? 'Search skills, name, discipline…' : 'Search by name…'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[240px]"
            />
            {isTurnkeyViewer && (
              <>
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
              </>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading specialists…
            </div>
          ) : isTurnkeyViewer ? (
            filteredFull.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredFull.map((t) => (
                  <TalentCard key={t.id} talent={t} isOwner={t.user_id === userId} onChanged={onChanged} />
                ))}
              </div>
            )
          ) : filteredDir.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {filteredDir.map((d) => (
                <div key={d.id} className="rounded-lg border border-border p-3">
                  <p className="font-medium text-sm truncate">{d.full_name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{d.years_experience} yrs experience</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {isTurnkeyViewer && talent.length > 0 && <TeamAssembler talent={talent} />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
      No specialists listed yet. Add your professional CV to get discovered.
    </div>
  );
}

function competenceLabel(score: number) {
  if (score >= 80) return { label: 'Expert', color: 'text-emerald-600' };
  if (score >= 60) return { label: 'Highly capable', color: 'text-primary' };
  if (score >= 40) return { label: 'Capable', color: 'text-amber-600' };
  return { label: 'Developing', color: 'text-muted-foreground' };
}

function TalentCard({ talent, isOwner, onChanged }: { talent: Talent; isOwner: boolean; onChanged: () => void }) {
  const [deleting, setDeleting] = useState(false);
  const competence = talent.score || computeCompetence(talent);
  const cl = competenceLabel(competence);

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
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge variant="secondary" className="gap-1"><Trophy className="w-3 h-3" /> {talent.score}</Badge>
            {talent.hourly_rate_usd != null && (
              <Badge className="gap-1 bg-emerald-600 hover:bg-emerald-600 text-white">
                <DollarSign className="w-3 h-3" />{talent.hourly_rate_usd}/hr
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
          {talent.competence_level && <Badge variant="outline" className="gap-1"><Gauge className="w-3 h-3" />{talent.competence_level}</Badge>}
          {talent.discipline && <Badge variant="outline">{talent.discipline}</Badge>}
          <Badge variant="outline" className="gap-1"><MapPin className="w-3 h-3" />{talent.continent}{talent.country ? ` · ${talent.country}` : ''}</Badge>
          {talent.availability && <Badge variant="outline">{talent.availability}</Badge>}
          {talent.willing_to_relocate && <Badge variant="outline" className="gap-1"><Plane className="w-3 h-3" />Relocate</Badge>}
          {talent.remote_advisory && <Badge variant="outline" className="gap-1"><Wifi className="w-3 h-3" />Remote</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Competence bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Competence</span>
            <span className={`font-medium ${cl.color}`}>{cl.label} · {competence}/100</span>
          </div>
          <Progress value={competence} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-md border border-border p-2">
            <p className="font-semibold text-foreground mb-0.5">Data-center experience</p>
            <p className="text-muted-foreground whitespace-pre-wrap">{talent.dc_experience_text || '—'}</p>
            {talent.dc_experience.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {talent.dc_experience.map((s) => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
              </div>
            )}
          </div>
          <div className="rounded-md border border-border p-2">
            <p className="font-semibold text-foreground mb-0.5">Non-data-center experience</p>
            <p className="text-muted-foreground whitespace-pre-wrap">{talent.non_dc_experience_text || '—'}</p>
            {talent.non_dc_sectors.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {talent.non_dc_sectors.map((s) => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}
              </div>
            )}
          </div>
        </div>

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

// -------- Team assembler (turnkey builders only) --------
function TeamAssembler({ talent }: { talent: Talent[] }) {
  const [discipline, setDiscipline] = useState('all');
  const [level, setLevel] = useState('all');
  const [team, setTeam] = useState<Talent[]>([]);

  const matches = talent.filter((t) => {
    if (discipline !== 'all' && t.discipline !== discipline) return false;
    if (level !== 'all' && t.competence_level !== level) return false;
    return true;
  });

  const add = (t: Talent) => setTeam((prev) => (prev.find((x) => x.id === t.id) ? prev : [...prev, t]));
  const removeMember = (id: string) => setTeam((prev) => prev.filter((x) => x.id !== id));
  const totalHourly = team.reduce((sum, t) => sum + (t.hourly_rate_usd ?? 0), 0);

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="w-5 h-5 text-primary" /> Assemble your build team
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Pick the discipline and level you need — Level 1 · Engineer, Level 2 · Technician or
          Level 3 · General labour — and build a costed team.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Select value={discipline} onValueChange={setDiscipline}>
            <SelectTrigger className="w-[220px]"><SelectValue placeholder="Discipline" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All disciplines</SelectItem>
              {TALENT_DISCIPLINES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-[220px]"><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              {TALENT_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
              Available ({matches.length})
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {matches.length === 0 && <p className="text-xs text-muted-foreground">No matches for this filter.</p>}
              {matches.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-md border border-border p-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{t.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.competence_level ?? '—'} · {t.discipline ?? t.role}
                      {t.hourly_rate_usd != null && <> · ${t.hourly_rate_usd}/hr</>}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="shrink-0 gap-1" onClick={() => add(t)}>
                    <Plus className="w-3.5 h-3.5" /> Add
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
              Your team ({team.length})
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {team.length === 0 && <p className="text-xs text-muted-foreground">No one added yet.</p>}
              {team.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-md border border-border p-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{t.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.competence_level ?? '—'}{t.hourly_rate_usd != null && <> · ${t.hourly_rate_usd}/hr</>}
                    </p>
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0 text-destructive" onClick={() => removeMember(t.id)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            {team.length > 0 && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
                <span className="text-muted-foreground">Combined hourly rate</span>
                <span className="font-semibold text-emerald-600">${totalHourly}/hr</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RegisterTalentDialog({
  userId, userEmail, existing, onChanged,
}: { userId?: string; userEmail?: string | null; existing: Talent | null; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const blank = useMemo(() => ({
    full_name: '', role: TALENT_ROLES[0] as string, discipline: '', competence_level: '',
    continent: '', country: '', experience_level: '', years_experience: '', hourly_rate_usd: '',
    availability: '', certifications: '', references_text: '', summary: '',
    dc_experience_text: '', non_dc_experience_text: '',
    contact_email: userEmail ?? '', contact_phone: '',
  }), [userEmail]);

  const [form, setForm] = useState(blank);
  const [skills, setSkills] = useState<string[]>([]);
  const [standards, setStandards] = useState<string[]>([]);
  const [dcExp, setDcExp] = useState<string[]>([]);
  const [nonDcSectors, setNonDcSectors] = useState<string[]>([]);
  const [relocate, setRelocate] = useState(false);
  const [remote, setRemote] = useState(false);

  const hydrate = () => {
    if (existing) {
      setForm({
        full_name: existing.full_name ?? '',
        role: existing.role ?? TALENT_ROLES[0],
        discipline: existing.discipline ?? '',
        competence_level: existing.competence_level ?? '',
        continent: existing.continent ?? '',
        country: existing.country ?? '',
        experience_level: existing.experience_level ?? '',
        years_experience: existing.years_experience != null ? String(existing.years_experience) : '',
        hourly_rate_usd: existing.hourly_rate_usd != null ? String(existing.hourly_rate_usd) : '',
        availability: existing.availability ?? '',
        certifications: (existing.certifications ?? []).join(', '),
        references_text: existing.references_text ?? '',
        summary: existing.summary ?? '',
        dc_experience_text: existing.dc_experience_text ?? '',
        non_dc_experience_text: existing.non_dc_experience_text ?? '',
        contact_email: existing.contact_email ?? userEmail ?? '',
        contact_phone: existing.contact_phone ?? '',
      });
      setSkills(existing.skills ?? []);
      setStandards(existing.standards ?? []);
      setDcExp(existing.dc_experience ?? []);
      setNonDcSectors(existing.non_dc_sectors ?? []);
      setRelocate(existing.willing_to_relocate);
      setRemote(existing.remote_advisory);
    } else {
      setForm(blank); setSkills([]); setStandards([]); setDcExp([]); setNonDcSectors([]);
      setRelocate(false); setRemote(false);
    }
  };

  const toggle = (list: string[], setList: (v: string[]) => void, v: string) =>
    setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const submit = async () => {
    if (!userId) { toast.error('Please sign in'); return; }
    if (!form.full_name.trim()) { toast.error('Add your name'); return; }
    if (!form.continent) { toast.error('Select your region'); return; }
    const certifications = form.certifications.split(',').map((c) => c.trim()).filter(Boolean);
    const years = parseInt(form.years_experience, 10) || 0;
    const rate = form.hourly_rate_usd.trim() ? Number(form.hourly_rate_usd) : null;
    if (rate != null && (Number.isNaN(rate) || rate < 0)) { toast.error('Enter a valid hourly rate'); return; }
    const score = computeCompetence({
      years_experience: years, competence_level: form.competence_level, skills, certifications,
      dc_experience: dcExp, dc_experience_text: form.dc_experience_text,
    });
    const payload = {
      user_id: userId,
      full_name: form.full_name.trim(),
      role: form.role,
      discipline: form.discipline || null,
      competence_level: form.competence_level || null,
      continent: form.continent,
      country: form.country.trim() || null,
      experience_level: form.experience_level || null,
      years_experience: years,
      hourly_rate_usd: rate,
      skills,
      certifications,
      standards,
      dc_experience: dcExp,
      non_dc_sectors: nonDcSectors,
      dc_experience_text: form.dc_experience_text.trim() || null,
      non_dc_experience_text: form.non_dc_experience_text.trim() || null,
      availability: form.availability || null,
      willing_to_relocate: relocate,
      remote_advisory: remote,
      references_text: form.references_text.trim() || null,
      summary: form.summary.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      score,
    };
    setSaving(true);
    const { error } = existing
      ? await supabase.from('dc_talent').update(payload).eq('id', existing.id)
      : await supabase.from('dc_talent').insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(existing ? 'CV updated' : 'CV added to the talent marketplace');
    setOpen(false);
    onChanged();
  };

  const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick}
      className={`text-xs rounded-full border px-2.5 py-1 transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-accent'}`}>
      {children}
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) hydrate(); }}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          {existing ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {existing ? 'Add / edit your CV' : 'Add your CV'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{existing ? 'Edit your data-center CV' : 'Build your data-center CV'}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Full name (name & surname)</Label>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Your name" />
            </div>
            <div className="space-y-1.5">
              <Label>Profession / role</Label>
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
              <Label>Discipline</Label>
              <Select value={form.discipline} onValueChange={(v) => setForm({ ...form, discipline: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {TALENT_DISCIPLINES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Level</Label>
              <Select value={form.competence_level} onValueChange={(v) => setForm({ ...form, competence_level: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {TALENT_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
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
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="e.g. Kenya" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Years of experience</Label>
              <Input type="number" value={form.years_experience} onChange={(e) => setForm({ ...form, years_experience: e.target.value })} placeholder="e.g. 8" />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Lock className="w-3 h-3" /> Hourly rate (USD)</Label>
              <Input type="number" value={form.hourly_rate_usd} onChange={(e) => setForm({ ...form, hourly_rate_usd: e.target.value })} placeholder="e.g. 45" />
              <p className="text-[10px] text-muted-foreground">Visible to turnkey builders only.</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Data-center experience</Label>
            <Textarea rows={2} value={form.dc_experience_text}
              onChange={(e) => setForm({ ...form, dc_experience_text: e.target.value })}
              placeholder="Data-center projects, roles and responsibilities." />
            <div className="flex flex-wrap gap-1.5 rounded-md border border-border p-2">
              {DC_EXPERIENCE.map((s) => <Chip key={s} active={dcExp.includes(s)} onClick={() => toggle(dcExp, setDcExp, s)}>{s}</Chip>)}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Non-data-center experience</Label>
            <Textarea rows={2} value={form.non_dc_experience_text}
              onChange={(e) => setForm({ ...form, non_dc_experience_text: e.target.value })}
              placeholder="Other sectors and relevant work outside data centers." />
            <div className="flex flex-wrap gap-1.5 rounded-md border border-border p-2">
              {NON_DC_SECTORS.map((s) => <Chip key={s} active={nonDcSectors.includes(s)} onClick={() => toggle(nonDcSectors, setNonDcSectors, s)}>{s}</Chip>)}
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
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : existing ? 'Save CV' : 'Add CV'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
