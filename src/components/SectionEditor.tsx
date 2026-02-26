import { AuditSection } from '@/data/template-sections';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Camera, Eye, FileWarning, AlertTriangle, Lightbulb, ClipboardList } from 'lucide-react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { StandardsReference } from '@/components/StandardsReference';
import { useState } from 'react';

interface SectionEditorProps {
  auditId: string;
  section: AuditSection;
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

export function SectionEditor({ auditId, section, onBack, onCapture, onUpdateContent }: SectionEditorProps) {
  // Local state for immediate feedback
  const [localContent, setLocalContent] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    section.subsections.forEach(sub => { initial[sub.id] = sub.content; });
    return initial;
  });

  const handleChange = (subsectionId: string, content: string) => {
    setLocalContent(prev => ({ ...prev, [subsectionId]: content }));
  };

  const handleBlur = (subsectionId: string) => {
    onUpdateContent(section.id, subsectionId, localContent[subsectionId] || '');
  };

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Button>
          <Button size="sm" onClick={onCapture} className="gap-2 font-mono text-xs">
            <Camera className="w-3.5 h-3.5" />
            Capture Evidence
          </Button>
        </div>
      </header>

      <main className="container max-w-2xl py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-[10px] font-mono text-primary tracking-widest uppercase">Section {section.number}</p>
          <h2 className="font-mono text-lg font-bold text-foreground">{section.title}</h2>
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
