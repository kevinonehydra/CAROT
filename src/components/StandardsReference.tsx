import { STANDARDS_BY_SECTION, StandardRequirement, TIER_SUMMARY } from '@/data/standards-reference';
import { Badge } from '@/components/ui/badge';
import { BookOpen, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StandardsReferenceProps {
  sectionId: string;
}

export function StandardsReference({ sectionId }: StandardsReferenceProps) {
  const [expanded, setExpanded] = useState(true);
  const sectionStandards = STANDARDS_BY_SECTION[sectionId];

  if (!sectionStandards || sectionStandards.requirements.length === 0) {
    return null;
  }

  const standardLabels: Record<string, string> = {
    'uptime': 'Uptime Institute',
    'tia-942': 'TIA-942',
    'tia-607-b': 'TIA-607-B',
    'tia-758-b': 'TIA-758-B',
  };

  const standardColors: Record<string, string> = {
    'uptime': 'border-primary/40 text-primary',
    'tia-942': 'border-warning/40 text-warning',
    'tia-607-b': 'border-success/40 text-success',
    'tia-758-b': 'border-accent/40 text-accent-foreground',
  };

  return (
    <div className="bg-card border border-primary/20 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary" />
          <span className="font-mono text-xs font-semibold text-primary">
            Standards Requirements ({sectionStandards.requirements.length})
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
              {sectionStandards.requirements.map(req => (
                <div key={req.id} className="border border-border rounded-lg p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-mono text-[11px] font-semibold text-foreground">{req.title}</h4>
                    <Badge variant="outline" className={`text-[9px] font-mono shrink-0 ${standardColors[req.standard]}`}>
                      {standardLabels[req.standard]}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{req.requirement}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[9px] font-mono text-muted-foreground">
                      Ref: {req.reference}
                    </span>
                    {req.tierRelevance && (
                      <Badge variant="outline" className="text-[9px] font-mono">
                        {req.tierRelevance}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}

              {/* PDF References */}
              {sectionStandards.pdfReferences.length > 0 && (
                <div className="pt-2 border-t border-border">
                  <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mb-2">
                    Reference Documents
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sectionStandards.pdfReferences.map(ref => (
                      <a
                        key={ref.path}
                        href={ref.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-primary hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {ref.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
