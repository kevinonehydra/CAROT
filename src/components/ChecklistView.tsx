import { useState } from 'react';
import { ChecklistItem, ComplianceStatus } from '@/types/audit';
import { updateChecklistItem } from '@/lib/audit-store';
import { STATUS_CONFIG } from '@/lib/status-config';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChecklistViewProps {
  auditId: string;
  checklist: ChecklistItem[];
}

export function ChecklistView({ auditId, checklist }: ChecklistViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

  const categories = [...new Set(checklist.map(c => c.category))];
  const filtered = filterCategory ? checklist.filter(c => c.category === filterCategory) : checklist;

  const statusOptions: ComplianceStatus[] = ['compliant', 'non-compliant', 'partial', 'na', 'not-checked'];

  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Button
          variant={filterCategory === null ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterCategory(null)}
          className="font-mono text-[10px] whitespace-nowrap"
        >
          All ({checklist.length})
        </Button>
        {categories.map(cat => {
          const count = checklist.filter(c => c.category === cat).length;
          return (
            <Button
              key={cat}
              variant={filterCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterCategory(cat)}
              className="font-mono text-[10px] whitespace-nowrap"
            >
              {cat} ({count})
            </Button>
          );
        })}
      </div>

      {/* Checklist Items */}
      <div className="space-y-2">
        {filtered.map(item => {
          const config = STATUS_CONFIG[item.status];
          const Icon = config.icon;
          const isExpanded = expandedId === item.id;

          return (
            <div key={item.id} className="bg-card border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="w-full p-3 flex items-start gap-3 text-left hover:bg-muted/30 transition-colors"
              >
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.className}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs font-semibold text-foreground truncate">{item.title}</span>
                    {item.tier && (
                      <Badge variant="outline" className="text-[9px] font-mono shrink-0">{item.tier}</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[9px] font-mono uppercase">
                      {item.standard === 'both' ? 'Uptime + TIA' : item.standard === 'uptime' ? 'Uptime' : 'TIA-942'}
                    </Badge>
                    <Badge variant="outline" className={`text-[9px] font-mono ${config.className}`}>
                      {config.label}
                    </Badge>
                  </div>
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 space-y-3 border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">{item.description}</p>

                      {/* Status Buttons */}
                      <div className="flex flex-wrap gap-1.5">
                        {statusOptions.map(status => {
                          const sc = STATUS_CONFIG[status];
                          return (
                            <Button
                              key={status}
                              variant={item.status === status ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => updateChecklistItem(auditId, item.id, { status })}
                              className={`font-mono text-[10px] ${item.status === status ? '' : sc.className}`}
                            >
                              {sc.label}
                            </Button>
                          );
                        })}
                      </div>

                      {/* Notes */}
                      <Textarea
                        placeholder="Add notes or observations..."
                        value={item.notes}
                        onChange={e => updateChecklistItem(auditId, item.id, { notes: e.target.value })}
                        className="font-mono text-xs bg-muted/30 min-h-[60px] resize-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
