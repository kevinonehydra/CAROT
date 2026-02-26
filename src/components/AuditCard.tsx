import { Audit } from '@/types/audit';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, User, ChevronRight, Layers } from 'lucide-react';

interface AuditCardProps {
  audit: Audit;
  onClick: () => void;
}

export function AuditCard({ audit, onClick }: AuditCardProps) {
  const totalSections = audit.sections.length;
  const filledSections = audit.sections.filter(s =>
    s.subsections.some(sub => sub.content.trim() !== '')
  ).length;
  const progress = totalSections > 0 ? Math.round((filledSections / totalSections) * 100) : 0;
  const evidenceCount = audit.mediaFiles.length;

  const statusColors = {
    draft: 'bg-muted text-muted-foreground',
    'in-progress': 'bg-primary/10 text-primary border-primary/30',
    completed: 'bg-success/10 text-success border-success/30',
  };

  return (
    <button
      onClick={onClick}
      className="w-full bg-card border border-border rounded-lg p-4 hover:border-primary/30 hover:glow-primary transition-all text-left group"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-mono text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {audit.projectNumber}_{audit.dcName}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{audit.revision}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider ${statusColors[audit.status]}`}>
            {audit.status}
          </Badge>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </div>

      <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground mb-3">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{audit.location}</span>
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{audit.issueDate.toLocaleDateString()}</span>
        <span className="flex items-center gap-1"><User className="w-3 h-3" />{audit.preparedBy}</span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-muted-foreground">{filledSections}/{totalSections} sections</span>
          <span className="text-muted-foreground">{evidenceCount} evidence files</span>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </button>
  );
}
