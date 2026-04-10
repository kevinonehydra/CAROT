import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, ArrowRight, Building2, MapPin, User, Hash, Loader2, LocateFixed, X, Layers } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TEMPLATE_SECTIONS } from '@/data/template-sections';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { AddCustomSection, type CustomSectionData } from '@/components/AddCustomSection';

const NewAudit = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [projectNumber, setProjectNumber] = useState('');
  const [dcName, setDcName] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [preparedBy, setPreparedBy] = useState(profile?.full_name || '');
  const [tier, setTier] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: 'Not supported', description: 'Geolocation is not supported by your browser.', variant: 'destructive' });
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoordinates({ lat: latitude, lng: longitude });
        setLocation(prev => {
          const coordStr = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          // Append coords if location text exists, otherwise just coords
          return prev.trim() ? `${prev.trim()} (${coordStr})` : coordStr;
        });
        setGeoLoading(false);
        toast({ title: 'Location captured', description: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` });
      },
      (err) => {
        setGeoLoading(false);
        toast({ title: 'Location error', description: err.message, variant: 'destructive' });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  const [selectedSections, setSelectedSections] = useState<string[]>(
    TEMPLATE_SECTIONS.map(t => t.id)
  );
  const [customSections, setCustomSections] = useState<CustomSectionData[]>([]);

  const toggleSection = (id: string) => {
    setSelectedSections(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const handleAddCustom = (section: CustomSectionData) => {
    setCustomSections(prev => [...prev, section]);
  };

  const removeCustomSection = (id: string) => {
    setCustomSections(prev => prev.filter(s => s.id !== id));
  };

  const handleCreate = async () => {
    if (!user || !profile?.organization_id) return;
    setLoading(true);

    // Build sections JSON from template
    const SUBSECTION_LABELS: Record<string, string> = {
      'observations': 'Site Observations',
      'risk-assessment': 'Risk Assessment',
      'short-term': 'Short-Term Recommendations',
      'long-term': 'Medium to Long-Term Recommendations',
      'summary': 'Overall Summary',
    };

    const templateSections = TEMPLATE_SECTIONS
      .filter(t => selectedSections.includes(t.id))
      .map(t => ({
        id: t.id,
        number: t.number,
        title: t.title,
        subsections: [
          { id: `${t.id}-obs`, title: 'Site Observations', type: 'observations', content: '', evidence: [] },
          { id: `${t.id}-risk`, title: 'Risk Assessment', type: 'risk-assessment', content: '', evidence: [] },
          { id: `${t.id}-short`, title: 'Short-Term Recommendations', type: 'short-term', content: '', evidence: [] },
          { id: `${t.id}-long`, title: 'Medium to Long-Term Recommendations', type: 'long-term', content: '', evidence: [] },
          { id: `${t.id}-summary`, title: 'Overall Summary', type: 'summary', content: '', evidence: [] },
        ],
      }));

    const customSectionsMapped = customSections.map((cs, idx) => ({
      id: cs.id,
      number: 100 + idx,
      title: cs.title,
      isCustom: true,
      subsections: cs.subsectionTypes.map(type => ({
        id: `${cs.id}-${type}`,
        title: SUBSECTION_LABELS[type] || type,
        type,
        content: '',
        evidence: [],
      })),
    }));

    const sections = [...templateSections, ...customSectionsMapped];

    const { data, error } = await supabase
      .from('audits')
      .insert({
        organization_id: profile.organization_id,
        created_by: user.id,
        project_number: projectNumber,
        dc_name: dcName,
        prepared_by: preparedBy,
        location,
        tier: tier || null,
        sections,
      })
      .select()
      .single();

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Add creator as lead team member
    await supabase.from('audit_team_members').insert({
      audit_id: data.id,
      name: preparedBy,
      role: 'Lead Auditor',
      email: user.email,
      is_lead: true,
    });

    setLoading(false);
    navigate(`/audit/${data.id}`);
  };

  const canProceed = step === 1
    ? projectNumber && dcName && location && preparedBy && tier
    : selectedSections.length > 0;

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center h-14">
          <Button variant="ghost" size="sm" onClick={() => step === 1 ? navigate('/') : setStep(1)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            {step === 1 ? 'Dashboard' : 'Back'}
          </Button>
          <div className="ml-4">
            <p className="text-xs font-mono text-muted-foreground tracking-widest uppercase">
              New Audit · Step {step}/2
            </p>
          </div>
        </div>
      </header>

      <main className="container max-w-lg py-8">
        {step === 1 ? (
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="font-mono text-lg font-bold text-foreground mb-1">Facility Details</h2>
              <p className="text-xs text-muted-foreground">MPT Audit Report Setup</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Hash className="w-3 h-3" /> Project Number
                </Label>
                <Input value={projectNumber} onChange={e => setProjectNumber(e.target.value)} placeholder="MPT0001" className="font-mono text-sm bg-card" />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Building2 className="w-3 h-3" /> Data Centre Name
                </Label>
                <Input value={dcName} onChange={e => setDcName(e.target.value)} placeholder="Project DC Name" className="font-mono text-sm bg-card" />
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Location
                </Label>
                <div className="flex gap-2">
                  <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Johannesburg, SA" className="font-mono text-sm bg-card flex-1" />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleGetLocation}
                    disabled={geoLoading}
                    className="shrink-0"
                    title="Get GPS coordinates"
                  >
                    {geoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4 text-primary" />}
                  </Button>
                </div>
                {coordinates && (
                  <p className="text-[10px] font-mono text-primary">
                    📍 {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <Layers className="w-3 h-3" /> Target Classification Standard
                </Label>
                <Select value={tier} onValueChange={setTier}>
                  <SelectTrigger className="font-mono text-sm bg-card">
                    <SelectValue placeholder="Select classification..." />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="px-2 py-1.5 text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Uptime Institute</div>
                    <SelectItem value="Tier I">Tier I — Basic Capacity</SelectItem>
                    <SelectItem value="Tier II">Tier II — Redundant Capacity</SelectItem>
                    <SelectItem value="Tier III">Tier III — Concurrently Maintainable</SelectItem>
                    <SelectItem value="Tier IV">Tier IV — Fault Tolerant</SelectItem>
                    <div className="px-2 py-1.5 mt-1 text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-wider border-t border-border">TIA-942</div>
                    <SelectItem value="TIA-942 Rated-1">Rated-1 — Basic Site Infrastructure</SelectItem>
                    <SelectItem value="TIA-942 Rated-2">Rated-2 — Redundant Component Capacity</SelectItem>
                    <SelectItem value="TIA-942 Rated-3">Rated-3 — Concurrently Maintainable</SelectItem>
                    <SelectItem value="TIA-942 Rated-4">Rated-4 — Fault Tolerant</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">AI analysis evaluates against Uptime Tier or TIA-942 Rated requirements.</p>
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
                  <User className="w-3 h-3" /> Prepared By
                </Label>
                <Input value={preparedBy} onChange={e => setPreparedBy(e.target.value)} placeholder="Name & Surname" className="font-mono text-sm bg-card" />
              </div>
            </div>

            <Button onClick={() => setStep(2)} disabled={!canProceed} className="w-full gap-2 font-mono text-xs">
              Select Audit Sections <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="font-mono text-lg font-bold text-foreground mb-1">Audit Sections</h2>
              <p className="text-xs text-muted-foreground">Select areas to include (per MPT template)</p>
            </div>

            <div className="space-y-2">
              {TEMPLATE_SECTIONS.map(section => (
                <label
                  key={section.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedSections.includes(section.id)
                      ? 'border-primary/40 bg-primary/5 glow-primary'
                      : 'border-border bg-card hover:border-border'
                  }`}
                >
                  <Checkbox
                    checked={selectedSections.includes(section.id)}
                    onCheckedChange={() => toggleSection(section.id)}
                  />
                  <span className="font-mono text-xs text-muted-foreground w-6">{section.number}.</span>
                  <span className="font-mono text-xs text-foreground">{section.title}</span>
                </label>
              ))}
            </div>

            {/* Custom sections */}
            {customSections.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono text-xs text-muted-foreground tracking-widest uppercase">Custom Sections</h3>
                {customSections.map(cs => (
                  <div
                    key={cs.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-accent/40 bg-accent/5"
                  >
                    <span className="font-mono text-xs text-foreground flex-1">{cs.title}</span>
                    <span className="text-[10px] text-muted-foreground">{cs.subsectionTypes.length} fields</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0"
                      onClick={() => removeCustomSection(cs.id)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <AddCustomSection onAdd={handleAddCustom} />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setSelectedSections(TEMPLATE_SECTIONS.map(t => t.id))} className="flex-1 font-mono text-xs">
                Select All
              </Button>
              <Button onClick={handleCreate} disabled={!canProceed || loading} className="flex-1 gap-2 font-mono text-xs">
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <>Start Audit <ArrowRight className="w-3.5 h-3.5" /></>}
              </Button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default NewAudit;
