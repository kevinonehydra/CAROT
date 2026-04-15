import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Download, Shield, AlertTriangle, CheckCircle, FileText, Image, Video, Mic, Wrench } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useQuery } from '@tanstack/react-query';
import type { AuditSection } from '@/data/template-sections';

const AuditReport = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const { data: audit } = useQuery({
    queryKey: ['audit', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('audits').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: org } = useQuery({
    queryKey: ['organization', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return null;
      const { data } = await supabase.from('organizations').select('*').eq('id', profile.organization_id).single();
      return data;
    },
    enabled: !!profile?.organization_id,
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['team-members', id],
    queryFn: async () => {
      const { data } = await supabase.from('audit_team_members').select('*').eq('audit_id', id!).order('sort_order');
      return data || [];
    },
    enabled: !!id,
  });

  const { data: evidenceFiles = [] } = useQuery({
    queryKey: ['evidence', id],
    queryFn: async () => {
      const { data } = await supabase.from('evidence_files').select('*').eq('audit_id', id!).order('created_at');
      return data || [];
    },
    enabled: !!id,
  });

  if (!audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="font-mono text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const sections = audit.sections as any as AuditSection[];
  const executiveSummary = audit.executive_summary as any || {};
  const documentControl = audit.document_control as any || {};
  const documentsProvided = audit.documents_provided as any[] || [];
  const conclusion = audit.conclusion as any || {};

  const evidenceIcon = (type: string) => {
    if (type === 'photo') return <Image className="w-3.5 h-3.5 text-primary" />;
    if (type === 'video') return <Video className="w-3.5 h-3.5 text-primary" />;
    if (type === 'audio') return <Mic className="w-3.5 h-3.5 text-primary" />;
    return <FileText className="w-3.5 h-3.5 text-primary" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50 print:hidden">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/audit/${audit.id}`)} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Button>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate(`/audit/${audit.id}/remediation`)} className="gap-2 font-mono text-xs">
              <Wrench className="w-3.5 h-3.5" /> Remediation
            </Button>
            <Button size="sm" variant="outline" onClick={() => window.print()} className="gap-2 font-mono text-xs">
              <Download className="w-3.5 h-3.5" /> Export PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-3xl py-8 space-y-8">
        {/* Report Cover */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3 py-8 border-b border-border">
          {org?.logo_url ? (
            <img src={org.logo_url} alt={org.name} className="w-24 h-24 object-contain mx-auto mb-4" />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mx-auto glow-primary-strong">
              <Shield className="w-6 h-6 text-primary" />
            </div>
          )}
          <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
            {org?.name || 'Data Centre Audit Report'}
          </p>
          <h1 className="font-mono text-xl font-bold text-foreground">
            {audit.project_number}_{audit.dc_name}_Audit Report
          </h1>
          <p className="font-mono text-sm text-muted-foreground">{audit.revision}</p>
          <div className="text-xs font-mono text-muted-foreground space-y-0.5">
            <p>Issue Date: {new Date(audit.issue_date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</p>
            <p>Prepared by: {audit.prepared_by}</p>
          </div>
          {teamMembers.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase mb-2">Audit Team</p>
              <div className="flex flex-wrap justify-center gap-3">
                {teamMembers.map((tm: any) => (
                  <div key={tm.id} className="bg-card border border-border rounded px-3 py-1.5">
                    <p className="text-xs font-mono text-foreground">{tm.name}</p>
                    <p className="text-[10px] text-muted-foreground">{tm.role}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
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
                  <td className="p-2 text-foreground">{documentControl.revision || '00'}</td>
                  <td className="p-2 text-foreground">{documentControl.date || new Date(audit.created_at).toLocaleDateString()}</td>
                  <td className="p-2 text-foreground">{documentControl.description || 'Initial audit'}</td>
                  <td className="p-2 text-foreground">{documentControl.preparedBy || audit.prepared_by}</td>
                  <td className="p-2 text-foreground">{documentControl.checkedBy || '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ReportSection>

        {/* 2. Executive Summary */}
        <ReportSection number={2} title="Executive Summary">
          <p className="text-xs text-muted-foreground mb-4">
            This audit presents an independent technical and operational assessment of the data centre facility.
          </p>
          {executiveSummary.overallPosition && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Overall Facility Position</h4>
              <p className="text-xs text-primary">{executiveSummary.overallPosition}</p>
            </div>
          )}
          {executiveSummary.keyStrengths && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Key Strengths Identified</h4>
              <p className="text-xs text-foreground">{executiveSummary.keyStrengths}</p>
            </div>
          )}
          {executiveSummary.principalRisks && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">Principal Risks and Constraints</h4>
              <p className="text-xs text-foreground">{executiveSummary.principalRisks}</p>
            </div>
          )}
        </ReportSection>

        {/* 4. Documents Provided */}
        {documentsProvided.length > 0 && (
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
                  {documentsProvided.map((doc: any, i: number) => (
                    <tr key={i} className="border-b border-border">
                      <td className="p-2 text-foreground">{doc.name}</td>
                      <td className="p-2">
                        {doc.provided ? <CheckCircle className="w-3.5 h-3.5 text-success" /> : <AlertTriangle className="w-3.5 h-3.5 text-destructive" />}
                      </td>
                      <td className="p-2 text-muted-foreground">{doc.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ReportSection>
        )}

        {/* Audit Sections */}
        {sections.filter(s => !(s as any).notRequired).map(section => {
          const obs = section.subsections.find(s => s.type === 'observations');
          const risk = section.subsections.find(s => s.type === 'risk-assessment');
          const shortTerm = section.subsections.find(s => s.type === 'short-term');
          const longTerm = section.subsections.find(s => s.type === 'long-term');
          const summary = section.subsections.find(s => s.type === 'summary');
          const hasContent = section.subsections.some(s => s.content.trim());
          const sectionEvidence = evidenceFiles.filter((m: any) => m.section_id === section.id);
          const standardsCited = (section as any).standardsCited as { clause: string; title: string; finding: string }[] | undefined;

          return (
            <ReportSection key={section.id} number={section.number} title={section.title}>
              {!hasContent ? (
                <p className="text-xs text-muted-foreground italic">No observations recorded for this section.</p>
              ) : (
                <div className="space-y-4">
                  {obs?.content && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">{section.number}.1 Site Observations</h4>
                      <p className="text-xs text-foreground whitespace-pre-wrap">{obs.content}</p>
                      {sectionEvidence.length > 0 && (
                        <p className="text-[10px] text-muted-foreground mt-2">📎 {sectionEvidence.length} evidence file(s) captured</p>
                      )}
                    </div>
                  )}
                  {risk?.content && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">{section.number}.2 Risk Assessment</h4>
                      <p className="text-xs text-foreground whitespace-pre-wrap">{risk.content}</p>
                    </div>
                  )}
                  {(shortTerm?.content || longTerm?.content) && (
                    <div>
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-1">{section.number}.3 Recommended Actions</h4>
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
                      <h4 className="font-mono text-xs font-semibold text-primary mb-1">{section.number}.4 Overall Summary</h4>
                      <p className="text-xs text-primary whitespace-pre-wrap">{summary.content}</p>
                    </div>
                  )}

                  {/* Standards Compliance Matrix */}
                  {standardsCited && standardsCited.length > 0 && (
                    <div className="mt-3">
                      <h4 className="font-mono text-xs font-semibold text-foreground mb-2">{section.number}.5 Standards Compliance Matrix</h4>
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left p-1.5 text-muted-foreground">Standard Clause</th>
                            <th className="text-left p-1.5 text-muted-foreground">Requirement</th>
                            <th className="text-left p-1.5 text-muted-foreground">Finding</th>
                          </tr>
                        </thead>
                        <tbody>
                          {standardsCited.map((sc, i) => (
                            <tr key={i} className="border-b border-border">
                              <td className="p-1.5 text-primary">{sc.clause}</td>
                              <td className="p-1.5 text-foreground">{sc.title}</td>
                              <td className="p-1.5">
                                <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  sc.finding === 'Compliant' ? 'bg-emerald-500/10 text-emerald-500' :
                                  sc.finding === 'Observation' ? 'bg-blue-500/10 text-blue-500' :
                                  sc.finding === 'Minor' ? 'bg-amber-500/10 text-amber-500' :
                                  sc.finding === 'Major' ? 'bg-orange-500/10 text-orange-500' :
                                  'bg-destructive/10 text-destructive'
                                }`}>{sc.finding}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </ReportSection>
          );
        })}

        {/* Conclusion */}
        <ReportSection number={33} title="Conclusion">
          {conclusion.overallAssessment && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.1 Overall Assessment</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{conclusion.overallAssessment}</p>
            </div>
          )}
          {conclusion.tierAlignment && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.2 Tier Alignment Summary</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{conclusion.tierAlignment}</p>
            </div>
          )}
          {conclusion.strategicOutlook && (
            <div className="mb-3">
              <h4 className="font-mono text-xs font-semibold text-foreground mb-1">33.3 Strategic Outlook</h4>
              <p className="text-xs text-foreground whitespace-pre-wrap">{conclusion.strategicOutlook}</p>
            </div>
          )}
          {!conclusion.overallAssessment && !conclusion.tierAlignment && !conclusion.strategicOutlook && (
            <p className="text-xs text-muted-foreground italic">Conclusion not yet written.</p>
          )}
        </ReportSection>

        {/* EVIDENCE SECTION */}
        <ReportSection number={34} title="Evidence">
          {evidenceFiles.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No evidence files have been captured for this audit.</p>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground mb-4">
                The following evidence was captured during the audit and is stored securely on the platform.
              </p>
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-2 text-muted-foreground">#</th>
                    <th className="text-left p-2 text-muted-foreground">Type</th>
                    <th className="text-left p-2 text-muted-foreground">File Name</th>
                    <th className="text-left p-2 text-muted-foreground">Section</th>
                    <th className="text-left p-2 text-muted-foreground">Date Captured</th>
                  </tr>
                </thead>
                <tbody>
                  {evidenceFiles.map((ef: any, i: number) => {
                    const sectionMatch = sections.find(s => s.id === ef.section_id);
                    return (
                      <tr key={ef.id} className="border-b border-border">
                        <td className="p-2 text-foreground">{i + 1}</td>
                        <td className="p-2 flex items-center gap-1.5">
                          {evidenceIcon(ef.file_type)}
                          <span className="text-foreground capitalize">{ef.file_type}</span>
                        </td>
                        <td className="p-2 text-foreground">{ef.file_name}</td>
                        <td className="p-2 text-muted-foreground">{sectionMatch ? `${sectionMatch.number}. ${sectionMatch.title}` : ef.section_id || '—'}</td>
                        <td className="p-2 text-muted-foreground">{new Date(ef.created_at).toLocaleDateString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </ReportSection>

        {/* Footer */}
        <div className="text-center py-4 border-t border-border space-y-1">
          <p className="text-[10px] font-mono text-muted-foreground">
            Generated by {org?.name || 'DC AUDIT'} · {new Date().toLocaleDateString()} · Based on TIA-942 & Uptime Institute Standards
          </p>
          <p className="text-[10px] font-mono text-muted-foreground/60 tracking-wider">
            Engineered by{' '}
            <a
              href="https://www.linkedin.com/in/kevin-c-667ab8176/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary/70 hover:text-primary transition-colors"
            >
              Kevin Chabangu
            </a>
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
