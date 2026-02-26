import { Audit } from '@/types/audit';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, User, ChevronRight } from 'lucide-react';

interface AuditCardProps {
  audit: Audit;
  onClick: () => void;
}

export function AuditCard({ audit, onClick }: AuditCardProps) {
  const compliant = audit.checklist.filter(c => c.status === 'compliant').length;
  const nonCompliant = audit.checklist.filter(c => c.status === 'non-compliant').length;
  const checked = audit.checklist.filter(c => c.status !== 'not-checked').length;
  const total = audit.checklist.length;
  const progress = total > 0 ? Math.round((checked / total) * 100) : 0;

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
            {audit.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{audit.facilityName}</p>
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
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{audit.date.toLocaleDateString()}</span>
        <span className="flex items-center gap-1"><User className="w-3 h-3" />{audit.auditor}</span>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-muted-foreground">{checked}/{total} items checked</span>
          <div className="flex gap-3">
            <span className="text-success">{compliant} pass</span>
            {nonCompliant > 0 && <span className="text-destructive">{nonCompliant} fail</span>}
          </div>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </button>
  );
}
