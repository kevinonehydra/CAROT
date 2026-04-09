import { AuditSection } from '@/data/template-sections';
import { MediaFile } from '@/types/audit';
import { Button } from '@/components/ui/button';
import {
  Camera, CheckCircle, Circle, ChevronRight, ChevronDown,
  MapPin, Shield, Building2, Zap, Fuel, Droplets, Flame,
  Thermometer, DoorOpen, Server, Wrench, Truck, Package,
  Monitor, Lock, BatteryCharging, CircuitBoard, Wind, Puzzle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface SectionsListProps {
  sections: AuditSection[];
  mediaFiles: MediaFile[];
  onSelect: (section: AuditSection) => void;
  onCapture: (section: AuditSection) => void;
  onToggleRequired?: (sectionId: string, notRequired: boolean) => void;
}

// Category definitions with icons and section IDs
const SECTION_CATEGORIES = [
  {
    name: 'Site & Perimeter',
    icon: MapPin,
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-400/10',
    borderColor: 'border-emerald-400/20',
    sectionIds: ['site-selection', 'perimeter', 'overall-site'],
  },
  {
    name: 'Power Systems',
    icon: Zap,
    color: 'text-amber-400',
    bgColor: 'bg-amber-400/10',
    borderColor: 'border-amber-400/20',
    sectionIds: ['mv-area', 'transformer', 'avr', 'power-distribution', 'ups-rectifier', 'battery'],
  },
  {
    name: 'Generators & Fuel',
    icon: Fuel,
    color: 'text-orange-400',
    bgColor: 'bg-orange-400/10',
    borderColor: 'border-orange-400/20',
    sectionIds: ['generator', 'fuel'],
  },
  {
    name: 'Cooling & Water',
    icon: Thermometer,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-400/10',
    borderColor: 'border-cyan-400/20',
    sectionIds: ['mep-water', 'water-treatment', 'outdoor-cooling', 'condenser-dx'],
  },
  {
    name: 'Fire Protection',
    icon: Flame,
    color: 'text-red-400',
    bgColor: 'bg-red-400/10',
    borderColor: 'border-red-400/20',
    sectionIds: ['fire-water', 'pre-action', 'fire-pump', 'fire-cylinder'],
  },
  {
    name: 'Data Halls & IT Spaces',
    icon: Server,
    color: 'text-violet-400',
    bgColor: 'bg-violet-400/10',
    borderColor: 'border-violet-400/20',
    sectionIds: ['data-halls', 'data-hall-mechanical', 'mmr'],
  },
  {
    name: 'Facility & Operations',
    icon: Building2,
    color: 'text-sky-400',
    bgColor: 'bg-sky-400/10',
    borderColor: 'border-sky-400/20',
    sectionIds: ['main-reception', 'passage-ways', 'delivery', 'staging'],
  },
  {
    name: 'Security & Monitoring',
    icon: Lock,
    color: 'text-pink-400',
    bgColor: 'bg-pink-400/10',
    borderColor: 'border-pink-400/20',
    sectionIds: ['noc', 'soc'],
  },
];

function getCategoriesForSections(sections: AuditSection[]) {
  const customSections = sections.filter(s => (s as any).isCustom);
  const categories = [...SECTION_CATEGORIES];
  if (customSections.length > 0) {
    categories.push({
      name: 'Custom Sections',
      icon: Puzzle,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-400/10',
      borderColor: 'border-indigo-400/20',
      sectionIds: customSections.map(s => s.id),
    });
  }
  return categories;
}

export function SectionsList({ sections, mediaFiles, onSelect, onCapture, onToggleRequired }: SectionsListProps) {
  const categories = getCategoriesForSections(sections);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(categories.map(c => c.name))
  );

  const toggleCategory = (name: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-3">
        TIVA Audit Sections
      </h3>

      {SECTION_CATEGORIES.map((category) => {
        const categorySections = category.sectionIds
          .map(id => sections.find(s => s.id === id))
          .filter(Boolean) as AuditSection[];

        if (categorySections.length === 0) return null;

        const requiredSections = categorySections.filter(s => !(s as any).notRequired);
        const filledCount = requiredSections.filter(s =>
          s.subsections.some(sub => sub.content.trim() !== '')
        ).length;
        const totalEvidence = categorySections.reduce((sum, s) => {
          return sum + mediaFiles.filter(m => m.sectionId === s.id).length;
        }, 0);
        const isExpanded = expandedCategories.has(category.name);
        const CategoryIcon = category.icon;
        const progress = requiredSections.length > 0 ? (filledCount / requiredSections.length) * 100 : 0;

        return (
          <motion.div
            key={category.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card/50 overflow-hidden"
          >
            {/* Category Header */}
            <button
              onClick={() => toggleCategory(category.name)}
              className="w-full flex items-center gap-3 p-4 hover:bg-muted/30 transition-colors"
            >
              <div className={`w-9 h-9 rounded-lg ${category.bgColor} flex items-center justify-center shrink-0`}>
                <CategoryIcon className={`w-4.5 h-4.5 ${category.color}`} />
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{category.name}</span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {filledCount}/{requiredSections.length}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="mt-1.5 h-1 w-full bg-muted/50 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${progress === 100 ? 'bg-emerald-400' : 'bg-primary'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>
              {totalEvidence > 0 && (
                <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                  📎 {totalEvidence}
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                  isExpanded ? '' : '-rotate-90'
                }`}
              />
            </button>

            {/* Section Items */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 space-y-1">
                    {categorySections.map((section) => {
                      const isNotRequired = !!(section as any).notRequired;
                      const hasFilled = section.subsections.some(s => s.content.trim() !== '');
                      const sectionEvidence = mediaFiles.filter(m => m.sectionId === section.id).length;
                      const filledSubs = section.subsections.filter(s => s.content.trim() !== '').length;
                      const totalSubs = section.subsections.length;

                      return (
                        <div
                          key={section.id}
                          className={`rounded-lg p-3 flex items-center gap-3 transition-all duration-150 cursor-pointer group
                            ${isNotRequired
                              ? 'bg-muted/5 border border-dashed border-border/50 opacity-50'
                              : hasFilled
                                ? 'bg-muted/20 border border-emerald-400/10 hover:border-emerald-400/30'
                                : 'bg-muted/10 border border-transparent hover:border-primary/20 hover:bg-muted/20'
                            }`}
                          onClick={() => !isNotRequired && onSelect(section)}
                        >
                          {isNotRequired ? (
                            <div className="w-4 h-4 rounded-full border border-muted-foreground/30 shrink-0 flex items-center justify-center">
                              <span className="text-[8px] text-muted-foreground">—</span>
                            </div>
                          ) : hasFilled ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-[10px] text-muted-foreground/60">{section.number}</span>
                              <span className={`text-[13px] font-medium truncate block ${isNotRequired ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                                {section.title}
                              </span>
                              {isNotRequired && (
                                <span className="text-[9px] font-mono text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded">N/R</span>
                              )}
                            </div>
                            {!isNotRequired && (
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[10px] text-muted-foreground">
                                  {filledSubs}/{totalSubs} fields
                                </span>
                                {sectionEvidence > 0 && (
                                  <span className="text-[10px] text-muted-foreground">
                                    📎 {sectionEvidence} evidence
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {onToggleRequired && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleRequired(section.id, !isNotRequired);
                              }}
                              className={`shrink-0 text-[9px] font-mono px-2 h-7 ${
                                isNotRequired
                                  ? 'opacity-100 text-primary hover:text-primary'
                                  : 'opacity-0 group-hover:opacity-100 text-muted-foreground'
                              } transition-opacity`}
                            >
                              {isNotRequired ? 'Restore' : 'N/R'}
                            </Button>
                          )}

                          {!isNotRequired && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => { e.stopPropagation(); onCapture(section); }}
                                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Camera className="w-3.5 h-3.5" />
                              </Button>
                              <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-foreground shrink-0 transition-colors" />
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
