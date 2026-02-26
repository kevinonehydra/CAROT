import { AuditSection } from '@/data/template-sections';
import { MediaFile } from '@/types/audit';
import { Button } from '@/components/ui/button';
import { Camera, CheckCircle, Circle, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface SectionsListProps {
  sections: AuditSection[];
  mediaFiles: MediaFile[];
  onSelect: (section: AuditSection) => void;
  onCapture: (section: AuditSection) => void;
}

export function SectionsList({ sections, mediaFiles, onSelect, onCapture }: SectionsListProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-mono font-semibold text-muted-foreground tracking-widest uppercase mb-3">
        Audit Sections (MPT Template)
      </h3>
      {sections.map((section, i) => {
        const hasFilled = section.subsections.some(s => s.content.trim() !== '');
        const sectionEvidence = mediaFiles.filter(m => m.sectionId === section.id).length;

        return (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
          >
            <div className="bg-card border border-border rounded-lg p-3 flex items-center gap-3 hover:border-primary/20 transition-colors">
              {hasFilled ? (
                <CheckCircle className="w-4 h-4 text-success shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
              )}
              <button
                onClick={() => onSelect(section)}
                className="flex-1 text-left min-w-0"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-muted-foreground">{section.number}.</span>
                  <span className="font-mono text-xs font-semibold text-foreground truncate">{section.title}</span>
                </div>
                {sectionEvidence > 0 && (
                  <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                    {sectionEvidence} evidence file(s)
                  </p>
                )}
              </button>
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => { e.stopPropagation(); onCapture(section); }}
                className="shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onSelect(section)}
                className="shrink-0"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
