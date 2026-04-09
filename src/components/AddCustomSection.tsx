import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Save, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';

const SUBSECTION_OPTIONS = [
  { type: 'observations', label: 'Site Observations' },
  { type: 'risk-assessment', label: 'Risk Assessment' },
  { type: 'short-term', label: 'Short-Term Recommendations' },
  { type: 'long-term', label: 'Medium to Long-Term Recommendations' },
  { type: 'summary', label: 'Overall Summary' },
] as const;

export interface CustomSectionData {
  id: string;
  title: string;
  subsectionTypes: string[];
}

interface AddCustomSectionProps {
  onAdd: (section: CustomSectionData) => void;
  buttonVariant?: 'default' | 'outline' | 'ghost';
  buttonSize?: 'default' | 'sm' | 'lg' | 'icon';
  buttonLabel?: string;
}

export function AddCustomSection({ onAdd, buttonVariant = 'outline', buttonSize = 'sm', buttonLabel = 'Add Custom Section' }: AddCustomSectionProps) {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    SUBSECTION_OPTIONS.map(o => o.type)
  );
  const [saving, setSaving] = useState(false);
  const [saveForLater, setSaveForLater] = useState(false);

  // Fetch saved custom sections
  const { data: savedSections = [] } = useQuery({
    queryKey: ['custom-sections', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return [];
      const { data } = await supabase
        .from('custom_sections')
        .select('*')
        .eq('organization_id', profile.organization_id)
        .order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!profile?.organization_id && open,
  });

  const toggleType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleAdd = async () => {
    if (!title.trim() || selectedTypes.length === 0) return;

    const sectionId = `custom-${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    // Save to DB if requested
    if (saveForLater && user && profile?.organization_id) {
      setSaving(true);
      await supabase.from('custom_sections').insert({
        organization_id: profile.organization_id,
        title: title.trim(),
        subsection_types: selectedTypes,
        created_by: user.id,
      });
      queryClient.invalidateQueries({ queryKey: ['custom-sections'] });
      setSaving(false);
      toast({ title: 'Section saved', description: 'This section is now available for future audits.' });
    }

    onAdd({
      id: sectionId,
      title: title.trim(),
      subsectionTypes: selectedTypes,
    });

    setTitle('');
    setSelectedTypes(SUBSECTION_OPTIONS.map(o => o.type));
    setSaveForLater(false);
    setOpen(false);
  };

  const handleUseSaved = (saved: any) => {
    const sectionId = `custom-${saved.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    onAdd({
      id: sectionId,
      title: saved.title,
      subsectionTypes: saved.subsection_types,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={buttonVariant} size={buttonSize} className="gap-2 font-mono text-xs">
          <Plus className="w-3.5 h-3.5" />
          {buttonLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-mono text-sm">Add Custom Section</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Saved sections */}
          {savedSections.length > 0 && (
            <div className="space-y-2">
              <Label className="font-mono text-xs text-muted-foreground">Saved Sections</Label>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {savedSections.map((s: any) => (
                  <button
                    key={s.id}
                    onClick={() => handleUseSaved(s)}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all text-left"
                  >
                    <span className="font-mono text-xs text-foreground">{s.title}</span>
                    <span className="text-[10px] text-muted-foreground">{s.subsection_types?.length || 0} fields</span>
                  </button>
                ))}
              </div>
              <div className="border-t border-border my-3" />
            </div>
          )}

          {/* New section form */}
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">Section Title</Label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Cable Management Area"
              className="font-mono text-sm bg-card"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">Include Subsections</Label>
            <div className="space-y-2">
              {SUBSECTION_OPTIONS.map(opt => (
                <label
                  key={opt.type}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-all ${
                    selectedTypes.includes(opt.type)
                      ? 'border-primary/40 bg-primary/5'
                      : 'border-border bg-card hover:border-border'
                  }`}
                >
                  <Checkbox
                    checked={selectedTypes.includes(opt.type)}
                    onCheckedChange={() => toggleType(opt.type)}
                  />
                  <span className="font-mono text-xs text-foreground">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <Checkbox
              checked={saveForLater}
              onCheckedChange={(v) => setSaveForLater(!!v)}
            />
            <span className="font-mono text-xs text-muted-foreground">Save for future audits</span>
          </label>

          <Button
            onClick={handleAdd}
            disabled={!title.trim() || selectedTypes.length === 0 || saving}
            className="w-full gap-2 font-mono text-xs"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Add Section
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
