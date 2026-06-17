import { AuditSection } from '@/data/template-sections';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Camera, Eye, FileWarning, AlertTriangle, Lightbulb, ClipboardList, Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { StandardsReference } from '@/components/StandardsReference';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { STANDARDS_BY_SECTION } from '@/data/standards-reference';

interface SectionEditorProps {
  auditId: string;
  section: AuditSection;
  tier?: string | null;
  onBack: () => void;
  onCapture: () => void;
  onUpdateContent: (sectionId: string, subsectionId: string, content: string) => void;
}

const SUBSECTION_META: Record<string, { icon: LucideIcon; hint: string }> = {
  'observations': { icon: Eye, hint: 'Describe what was observed during the inspection of this area.' },
  'risk-assessment': { icon: AlertTriangle, hint: 'Assess the risks identified based on TIA-942 and Uptime Tier intent.' },
  'short-term': { icon: Lightbulb, hint: 'Actions that can be implemented within existing constraints to reduce risk.' },
  'long-term': { icon: ClipboardList, hint: 'Structural or systemic changes requiring capital planning.' },
  'summary': { icon: FileWarning, hint: 'Overall assessment of this area (shown in blue in the final report).' },
};

const SUBSECTION_TYPE_TO_FIELD: Record<string, string> = {
  'observations': 'observations',
  'risk-assessment': 'riskAssessment',
  'short-term': 'shortTermRecommendations',
  'long-term': 'longTermRecommendations',
  'summary': 'summary',
};

export function SectionEditor({ auditId, section, tier, onBack, onCapture, onUpdateContent }: SectionEditorProps) {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);

  // Local state for immediate feedback
  const [localContent, setLocalContent] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    section.subsections.forEach(sub => { initial[sub.id] = sub.content; });
    return initial;
  });

  // Fetch evidence files for this section
  const { data: evidenceFiles = [] } = useQuery({
    queryKey: ['evidence', auditId, section.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('evidence_files')
        .select('*')
        .eq('audit_id', auditId)
        .eq('section_id', section.id);
      return data || [];
    },
  });

  const handleChange = (subsectionId: string, content: string) => {
    setLocalContent(prev => ({ ...prev, [subsectionId]: content }));
  };

  const handleBlur = (subsectionId: string) => {
    onUpdateContent(section.id, subsectionId, localContent[subsectionId] || '');
  };

  const handleAIAnalysis = async () => {
    setAnalyzing(true);
    toast({ title: '🤖 AI Analysis Started', description: 'Analyzing evidence against Uptime & TIA-942 standards...' });

    try {
      // Get public URLs for evidence images/photos
      const imageUrls: string[] = [];
      for (const ef of evidenceFiles) {
        if (ef.file_type === 'photo' || ef.file_type === 'video') {
          const { data: urlData } = await supabase.storage.from('evidence').createSignedUrl(ef.storage_path, 3600);
          if (urlData?.signedUrl) {
            imageUrls.push(urlData.signedUrl);
          }
        }
      }

      // Get standards for this section
      const sectionStandards = STANDARDS_BY_SECTION[section.id];
      const standards = sectionStandards?.requirements || [];

      const { data, error } = await supabase.functions.invoke('analyze-evidence', {
        body: {
          auditId,
          sectionId: section.id,
          sectionTitle: section.title,
          standards,
          evidenceUrls: imageUrls,
          tier: tier || null,
        },
      });

      if (error) throw error;

      if (data?.error) {
        toast({ title: 'AI Error', description: data.error, variant: 'destructive' });
        setAnalyzing(false);
        return;
      }

      const findings = data?.findings;
      if (!findings) {
        toast({ title: 'No findings', description: 'AI returned no structured findings.', variant: 'destructive' });
        setAnalyzing(false);
        return;
      }

      // Map AI findings to subsections
      const updates: Record<string, string> = {};
      for (const sub of section.subsections) {
        const fieldKey = SUBSECTION_TYPE_TO_FIELD[sub.type];
        if (fieldKey && findings[fieldKey]) {
          updates[sub.id] = findings[fieldKey];
          setLocalContent(prev => ({ ...prev, [sub.id]: findings[fieldKey] }));
          onUpdateContent(section.id, sub.id, findings[fieldKey]);
        }
      }

      // Save standards cited if returned
      if (findings.standardsCited) {
        onUpdateContent(section.id, '__standardsCited__', JSON.stringify(findings.standardsCited));
      }

      toast({ title: '✅ AI Analysis Complete', description: `Generated findings for ${Object.keys(updates).length} subsections.` });
    } catch (err: any) {
      console.error('AI analysis error:', err);
      toast({ title: 'Analysis Failed', description: err.message || 'Unknown error', variant: 'destructive' });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Button>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleAIAnalysis}
              disabled={analyzing}
              className="gap-2 font-mono text-xs border-primary/30 text-primary hover:bg-primary/10"
            >
              {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {analyzing ? 'Analyzing...' : 'AI Analyze'}
            </Button>
            <Button size="sm" onClick={onCapture} className="gap-2 font-mono text-xs">
              <Camera className="w-3.5 h-3.5" />
              Capture
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-2xl py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-[10px] font-mono text-primary tracking-widest uppercase">Section {section.number}</p>
          <h2 className="font-mono text-lg font-bold text-foreground">{section.title}</h2>
          {evidenceFiles.length > 0 && (
            <p className="text-[10px] font-mono text-muted-foreground mt-1">
              📎 {evidenceFiles.length} evidence file(s) captured · AI analysis will use these
            </p>
          )}
        </motion.div>

        <StandardsReference sectionId={section.id} />

        {section.subsections.map((sub, i) => {
          const meta = SUBSECTION_META[sub.type] || { icon: Eye, hint: '' };
          const Icon = meta.icon;

          return (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-lg p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${sub.type === 'summary' ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-mono text-xs font-semibold text-foreground">
                  {section.number}.{i + 1} {sub.title}
                </h3>
              </div>
              <p className="text-[10px] text-muted-foreground">{meta.hint}</p>
              <Textarea
                placeholder={`Enter ${sub.title.toLowerCase()}...`}
                value={localContent[sub.id] ?? ''}
                onChange={e => handleChange(sub.id, e.target.value)}
                onBlur={() => handleBlur(sub.id)}
                className={`font-mono text-xs bg-muted/30 min-h-[100px] resize-none ${
                  sub.type === 'summary' ? 'border-primary/20' : ''
                }`}
              />
            </motion.div>
          );
        })}
      </main>
    </div>
  );
}
