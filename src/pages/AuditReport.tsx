import { useSyncExternalStore } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Shield, ShieldCheck, ShieldX, AlertTriangle } from 'lucide-react';
import { getAudit, subscribeToAudits, getAudits } from '@/lib/audit-store';
import { STATUS_CONFIG } from '@/lib/status-config';

const AuditReport = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useSyncExternalStore(subscribeToAudits, getAudits);
  const audit = id ? getAudit(id) : undefined;

  if (!audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="font-mono text-sm text-muted-foreground">Audit not found</p>
      </div>
    );
  }

  const categories = [...new Set(audit.checklist.map(c => c.category))];
  const totalChecked = audit.checklist.filter(c => c.status !== 'not-checked').length;
  const compliant = audit.checklist.filter(c => c.status === 'compliant').length;
  const nonCompliant = audit.checklist.filter(c => c.status === 'non-compliant').length;
  const partial = audit.checklist.filter(c => c.status === 'partial').length;
  const totalEvidence = audit.rooms.reduce((acc, r) => acc + r.evidenceCount, 0);
  const score = totalChecked > 0 ? Math.round((compliant / totalChecked) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50 print:hidden">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/audit/${audit.id}`)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Button>
          <Button size="sm" variant="outline" onClick={() => window.print()} className="gap-2 font-mono text-xs">
            <Download className="w-3.5 h-3.5" /> Export PDF
          </Button>
        </div>
      </header>

      <main className="container max-w-3xl py-8 space-y-8">
        {/* Report Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mx-auto glow-primary-strong">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <h1 className="font-mono text-xl font-bold text-foreground">Data Center Compliance Report</h1>
          <p className="text-xs text-muted-foreground font-mono">Uptime Institute & TIA-942 Standards</p>
        </motion.div>

        {/* Facility Info */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-3">
          <h2 className="font-mono text-xs font-semibold text-muted-foreground tracking-widest uppercase">Facility Information</h2>
          <div className="grid grid-cols-2 gap-4 text-sm font-mono">
            <div><span className="text-muted-foreground text-xs">Audit Name</span><p className="text-foreground">{audit.name}</p></div>
            <div><span className="text-muted-foreground text-xs">Facility</span><p className="text-foreground">{audit.facilityName}</p></div>
            <div><span className="text-muted-foreground text-xs">Location</span><p className="text-foreground">{audit.location}</p></div>
            <div><span className="text-muted-foreground text-xs">Auditor</span><p className="text-foreground">{audit.auditor}</p></div>
            <div><span className="text-muted-foreground text-xs">Date</span><p className="text-foreground">{audit.date.toLocaleDateString()}</p></div>
            <div><span className="text-muted-foreground text-xs">Evidence Files</span><p className="text-foreground">{totalEvidence}</p></div>
          </div>
        </div>

        {/* Compliance Score */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="font-mono text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-4">Overall Compliance Score</h2>
          <div className="flex items-center gap-8">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" strokeWidth="8" className="fill-none stroke-muted" />
                <circle
                  cx="50" cy="50" r="40" strokeWidth="8"
                  strokeDasharray={`${score * 2.51} 251`}
                  strokeLinecap="round"
                  className={`fill-none ${score >= 80 ? 'stroke-success' : score >= 50 ? 'stroke-warning' : 'stroke-destructive'}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-xl font-bold text-foreground">{score}%</span>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-success" />
                <div>
                  <p className="font-mono text-sm font-bold text-foreground">{compliant}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">Compliant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ShieldX className="w-4 h-4 text-destructive" />
                <div>
                  <p className="font-mono text-sm font-bold text-foreground">{nonCompliant}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">Non-Compliant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" />
                <div>
                  <p className="font-mono text-sm font-bold text-foreground">{partial}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">Partial</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="font-mono text-sm font-bold text-foreground">{audit.checklist.length - totalChecked}</p>
                  <p className="text-[10px] font-mono text-muted-foreground">Not Checked</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Non-Compliance Issues */}
        {nonCompliant > 0 && (
          <div className="bg-card border border-destructive/20 rounded-lg p-6">
            <h2 className="font-mono text-xs font-semibold text-destructive tracking-widest uppercase mb-4 flex items-center gap-2">
              <ShieldX className="w-4 h-4" /> Non-Compliance Issues
            </h2>
            <div className="space-y-3">
              {audit.checklist.filter(c => c.status === 'non-compliant').map(item => (
                <div key={item.id} className="border border-border rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[9px] font-mono">
                      {item.standard === 'both' ? 'Uptime + TIA' : item.standard}
                    </Badge>
                    {item.tier && <Badge variant="outline" className="text-[9px] font-mono">{item.tier}</Badge>}
                  </div>
                  <p className="font-mono text-xs font-semibold text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                  {item.notes && (
                    <p className="text-xs text-destructive mt-2 border-t border-border pt-2">
                      <span className="font-semibold">Notes:</span> {item.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Breakdown */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="font-mono text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-4">Category Breakdown</h2>
          <div className="space-y-4">
            {categories.map(category => {
              const items = audit.checklist.filter(c => c.category === category);
              const catCompliant = items.filter(c => c.status === 'compliant').length;
              const catTotal = items.filter(c => c.status !== 'not-checked' && c.status !== 'na').length;
              const catScore = catTotal > 0 ? Math.round((catCompliant / catTotal) * 100) : 0;

              return (
                <div key={category}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs text-foreground">{category}</span>
                    <span className={`font-mono text-xs font-bold ${catScore >= 80 ? 'text-success' : catScore >= 50 ? 'text-warning' : 'text-destructive'}`}>
                      {catScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${catScore >= 80 ? 'bg-success' : catScore >= 50 ? 'bg-warning' : 'bg-destructive'}`}
                      style={{ width: `${catScore}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rooms Inspected */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="font-mono text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-4">Areas Inspected</h2>
          <div className="space-y-2">
            {audit.rooms.map(room => (
              <div key={room.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="font-mono text-xs text-foreground">{room.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-muted-foreground">{room.evidenceCount} files</span>
                  <Badge variant="outline" className={`text-[9px] font-mono ${
                    room.status === 'completed' ? 'text-success' : room.status === 'in-progress' ? 'text-primary' : 'text-muted-foreground'
                  }`}>
                    {room.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-4 border-t border-border">
          <p className="text-[10px] font-mono text-muted-foreground">
            Generated by DC AUDIT · {new Date().toLocaleDateString()} · Based on Uptime Institute & TIA-942 Standards
          </p>
        </div>
      </main>
    </div>
  );
};

export default AuditReport;
