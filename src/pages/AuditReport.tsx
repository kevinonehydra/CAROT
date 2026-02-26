import { useSyncExternalStore } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Shield, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { getAudit, subscribeToAudits, getAudits } from '@/lib/audit-store';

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

  const filledSections = audit.sections.filter(s => s.subsections.some(sub => sub.content.trim() !== ''));
  const sectionsWithRisks = audit.sections.filter(s =>
    s.subsections.find(sub => sub.type === 'risk-assessment')?.content.trim()
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Print-hidden header */}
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
        {/* Report Cover */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3 py-8 border-b border-border">
          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mx-auto glow-primary-strong">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Master Power Technologies</p>
          <h1 className="font-mono text-xl font-bold text-foreground">
            {audit.projectNumber}_{audit.dcName}_Audit Report
          </h1>
          <p className="font-mono text-sm text-muted-foreground">{audit.revision}</p>
          <div className="text-xs font-mono text-muted-foreground space-y-0.5">
            <p>Issue Date: {audit.issueDate.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</p>
            <p>Prepared by: {audit.preparedBy}</p>
          </div>
        </motion.div>

        {/* 1. Document Control */}
        <ReportSection number={1} title="Document Control / Approval">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground">Rev</th>
                  <th className="text-left p-2 text-muted-foreground">Date</th>
                  <th className="text-left p-2 text-muted-foreground">Description</th>
                  <th className="text-left p-2 text-muted-foreground">Prepared by</th>
                  <th className="text-left p-2 text-muted-foreground">Checked by</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="p-2 text-foreground">{audit.documentControl.revision}</td>
                  <td className="p-2 text-foreground">{audit.documentControl.date}</td>
                  <td className="p-2 text-foreground">{audit.documentControl.description}</td>
                  <td className="p-2 text-foreground">{audit.documentControl.preparedBy}</td>
                  <td className="p-2 text-foreground">{audit.documentControl.checkedBy || '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ReportSection>

        {/* 2. Executive Summary */}
        <ReportSection number={2} title="Executive Summary">
          <p className="text-xs text-muted-foreground mb-4">
            This audit presents an independent technical and operational assessment of the data centre facility against recognised data centre standards and industry good practice, with particular reference to TIA-942 and Uptime Institute Tier intent.
          </p>
          {audit.executiveSummary.overallPosition && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Overall Facility Position</h4>
              <p className="text-xs text-primary">{audit.executiveSummary.overallPosition}</p>
            </div>
          )}
          {audit.executiveSummary.keyStrengths && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Key Strengths Identified</h4>
              <p className="text-xs text-foreground">{audit.executiveSummary.keyStrengths}</p>
            </div>
          )}
          {audit.executiveSummary.principalRisks && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Principal Risks and Constraints</h4>
              <p className="text-xs text-foreground">{audit.executiveSummary.principalRisks}</p>
            </div>
          )}
          {audit.executiveSummary.governanceConstraints && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Governance Constraints</h4>
              <p className="text-xs text-foreground">{audit.executiveSummary.governanceConstraints}</p>
            </div>
          )}
        </ReportSection>

        {/* 4. Documents Provided */}
        <ReportSection number={4} title="Documents Provided by Customer">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2 text-muted-foreground">Document</th>
                  <th className="text-left p-2 text-muted-foreground">Provided</th>
                  <th className="text-left p-2 text-muted-foreground">Notes</th>
                </tr>
              </thead>
              <tbody>
                {audit.documentsProvided.map((doc, i) => (
                  <tr key={i} className="border-b border-border">
                    <td className="p-2 text-foreground">{doc.name}</td>
                    <td className="p-2">
                      {doc.provided ? (
                        <CheckCircle className="w-3.5 h-3.5 text-success" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                      )}
                    </td>
                    <td className="p-2 text-muted-foreground">{doc.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ReportSection>

        {/* Audit Sections (5-32) */}
        {audit.sections.map(section => {
          const obs = section.subsections.find(s => s.type === 'observations');
          const risk = section.subsections.find(s => s.type === 'risk-assessment');
          const shortTerm = section.subsections.find(s => s.type === 'short-term');
          const longTerm = section.subsections.find(s => s.type === 'long-term');
          const summary = section.subsections.find(s => s.type === 'summary');
          const hasContent = section.subsections.some(s => s.content.trim());
          const sectionEvidence = audit.mediaFiles.filter(m => m.sectionId === section.id);

          return (
            <ReportSection key={section.id} number={section.number} title={section.title}>
              {!hasContent ? (
                <p className="text-xs text-muted-foreground italic">No observations recorded for this section.</p>
              ) : (
                <div className="space-y-4">
                  {obs?.content && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">
                        {section.number}.1 Site Observations
                      </h4>
                      <p className="text-xs text-foreground whitespace-pre-wrap">{obs.content}</p>
                      {sectionEvidence.length > 0 && (
                        <p className="text-[10px] text-muted-foreground mt-2">
                          📎 {sectionEvidence.length} evidence file(s) captured
                        </p>
                      )}
                    </div>
                  )}
                  {risk?.content && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">
                        {section.number}.2 Risk Assessment
                      </h4>
                      <p className="text-xs text-foreground whitespace-pre-wrap">{risk.content}</p>
                    </div>
                  )}
                  {(shortTerm?.content || longTerm?.content) && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">
                        {section.number}.3 Recommended Actions
                      </h4>
                      {shortTerm?.content && (
                        <div className="mb-2">
                          <p className="text-[10px] font-mono text-muted-foreground mb-0.5">Short-Term:</p>
                          <p className="text-xs text-foreground whitespace-pre-wrap">{shortTerm.content}</p>
                        </div>
                      )}
                      {longTerm?.content && (
                        <div>
                          <p className="text-[10px] font-mono text-muted-foreground mb-0.5">Medium to Long-Term:</p>
                          <p className="text-xs text-foreground whitespace-pre-wrap">{longTerm.content}</p>
                        </div>
                      )}
                    </div>
                  )}
                  {summary?.content && (
                    <div className="border-l-2 border-primary pl-3">
                      <h4 className="font-mono text-xs font-semibold text-primary mb-1">
                        {section.number}.4 Overall Summary
                      </h4>
                      <p className="text-xs text-primary whitespace-pre-wrap">{summary.content}</p>
                    </div>
                  )}
                </div>
              )}
            </ReportSection>
          );
        })}

        {/* 33. Conclusion */}
        <ReportSection number={33} title="Conclusion">
          {audit.conclusion.overallAssessment && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.1 Overall Assessment</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{audit.conclusion.overallAssessment}</p>
            </div>
          )}
          {audit.conclusion.tierAlignment && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.2 Tier Alignment Summary (Informational)</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{audit.conclusion.tierAlignment}</p>
            </div>
          )}
          {audit.conclusion.strategicOutlook && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.3 Strategic Outlook and Path Forward</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{audit.conclusion.strategicOutlook}</p>
            </div>
          )}
          {!audit.conclusion.overallAssessment && !audit.conclusion.tierAlignment && !audit.conclusion.strategicOutlook && (
            <p className="text-xs text-muted-foreground italic">Conclusion not yet written.</p>
          )}
        </ReportSection>

        {/* Footer */}
        <div className="text-center py-4 border-t border-border">
          <p className="text-[10px] font-mono text-muted-foreground">
            Generated by DC AUDIT · {new Date().toLocaleDateString()} · Based on TIA-942 & Uptime Institute Standards
          </p>
          <p className="text-[10px] font-mono text-muted-foreground">
            Master Power Technologies (Pty) Ltd
          </p>
        </div>
      </main>
    </div>
  );
};

function ReportSection({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-lg p-6"
    >
      <h2 className="font-mono text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
        <span className="text-primary">{number}.</span> {title}
      </h2>
      {children}
    </motion.div>
  );
}

export default AuditReport;
