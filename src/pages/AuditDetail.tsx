import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Camera, FileText, Shield, Sparkles, Loader2, Save, Gauge } from 'lucide-react';
import { SectionsList } from '@/components/SectionsList';
import { SectionEditor } from '@/components/SectionEditor';
import { EvidenceCapture } from '@/components/EvidenceCapture';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AuditSection } from '@/data/template-sections';
import { useBulkAIAnalysis } from '@/hooks/use-bulk-ai-analysis';
import { AddCustomSection, type CustomSectionData } from '@/components/AddCustomSection';
import { ImageClassifier } from '@/components/ImageClassifier';

const AuditDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState<AuditSection | null>(null);
  const [captureSection, setCaptureSection] = useState<AuditSection | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const { state: bulkState, runBulkAnalysis } = useBulkAIAnalysis(id || '');

  const { data: audit, isLoading } = useQuery({
    queryKey: ['audit', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audits')
        .select('*')
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: evidenceFiles = [] } = useQuery({
    queryKey: ['evidence', id],
    queryFn: async () => {
      const { data } = await supabase
        .from('evidence_files')
        .select('*')
        .eq('audit_id', id!);
      return data || [];
    },
    enabled: !!id,
  });

  const updateSectionMutation = useMutation({
    mutationFn: async ({ sectionId, subsectionId, content }: { sectionId: string; subsectionId: string; content: string }) => {
      if (!audit) return;
      setSaveStatus('saving');
      const sections = (audit.sections as any[]).map((s: any) => {
        if (s.id !== sectionId) return s;
        if (subsectionId === '__standardsCited__') {
          try {
            return { ...s, standardsCited: JSON.parse(content) };
          } catch {
            return s;
          }
        }
        return {
          ...s,
          subsections: s.subsections.map((sub: any) =>
            sub.id === subsectionId ? { ...sub, content } : sub
          ),
        };
      });
      const { error } = await supabase
        .from('audits')
        .update({ sections, status: audit.status === 'draft' ? 'in-progress' : audit.status })
        .eq('id', audit.id);
      if (error) throw error;
    },
    onSuccess: () => {
      setSaveStatus('saved');
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
    },
    onError: () => {
      setSaveStatus('unsaved');
    },
  });

  // Warn user before leaving with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (updateSectionMutation.isPending) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [updateSectionMutation.isPending]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!audit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-mono text-sm text-muted-foreground">Audit not found</p>
          <Button variant="outline" onClick={() => navigate('/')} className="mt-4 font-mono text-xs">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const sections = audit.sections as any as AuditSection[];
  const requiredSections = sections.filter(s => !(s as any).notRequired);
  const filledSections = requiredSections.filter(s =>
    s.subsections.some(sub => sub.content.trim() !== '')
  ).length;

  

  const sectionsWithEvidenceNoContent = sections.filter(section => {
    if ((section as any).notRequired) return false;
    const hasEvidence = evidenceFiles.some(ef => ef.section_id === section.id);
    const hasContent = section.subsections.some(sub => sub.content.trim() !== '');
    return hasEvidence && !hasContent;
  }).length;

  // Convert evidence files for legacy media format
  const mediaFiles = evidenceFiles.map((ef: any) => ({
    id: ef.id,
    type: ef.file_type as 'video' | 'photo' | 'audio',
    url: '',
    timestamp: new Date(ef.created_at),
    sectionId: ef.section_id || '',
    fileName: ef.file_name,
  }));

  const handleUpdateContent = (sectionId: string, subsectionId: string, content: string) => {
    updateSectionMutation.mutate({ sectionId, subsectionId, content });
  };

  const handleToggleRequired = async (sectionId: string, notRequired: boolean) => {
    if (!audit) return;
    const updatedSections = (audit.sections as any[]).map((s: any) =>
      s.id === sectionId ? { ...s, notRequired } : s
    );
    await supabase.from('audits').update({ sections: updatedSections }).eq('id', audit.id);
    queryClient.invalidateQueries({ queryKey: ['audit', id] });
  };

  const SUBSECTION_LABELS: Record<string, string> = {
    'observations': 'Site Observations',
    'risk-assessment': 'Risk Assessment',
    'short-term': 'Short-Term Recommendations',
    'long-term': 'Medium to Long-Term Recommendations',
    'summary': 'Overall Summary',
  };

  const handleAddCustomSection = async (customSection: CustomSectionData) => {
    if (!audit) return;
    const newSection = {
      id: customSection.id,
      number: 100 + (audit.sections as any[]).filter((s: any) => s.isCustom).length,
      title: customSection.title,
      isCustom: true,
      subsections: customSection.subsectionTypes.map(type => ({
        id: `${customSection.id}-${type}`,
        title: SUBSECTION_LABELS[type] || type,
        type,
        content: '',
        evidence: [],
      })),
    };
    const updatedSections = [...(audit.sections as any[]), newSection];
    await supabase.from('audits').update({ sections: updatedSections }).eq('id', audit.id);
    queryClient.invalidateQueries({ queryKey: ['audit', id] });
  };

  if (activeSection) {
    return (
      <SectionEditor
        auditId={audit.id}
        section={activeSection}
        tier={(audit as any).tier}
        onBack={() => setActiveSection(null)}
        onCapture={() => setCaptureSection(activeSection)}
        onUpdateContent={handleUpdateContent}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2 font-mono text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              Dashboard
            </Button>
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-mono ${
              saveStatus === 'saving' ? 'bg-amber-500/10 text-amber-500' :
              saveStatus === 'unsaved' ? 'bg-destructive/10 text-destructive' :
              'bg-emerald-500/10 text-emerald-500'
            }`}>
              {saveStatus === 'saving' ? (
                <><Loader2 className="w-2.5 h-2.5 animate-spin" /> Saving...</>
              ) : saveStatus === 'unsaved' ? (
                <><Save className="w-2.5 h-2.5" /> Unsaved</>
              ) : (
                <><Save className="w-2.5 h-2.5" /> Auto-saved</>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <AddCustomSection onAdd={handleAddCustomSection} buttonLabel="Add Section" />
            {sectionsWithEvidenceNoContent > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => runBulkAnalysis(sections, evidenceFiles, audit.sections as any[], (audit as any).tier)}
                disabled={bulkState.running}
                className="gap-2 font-mono text-xs border-primary/30 text-primary hover:bg-primary/10"
              >
                {bulkState.running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {bulkState.running
                  ? `Analyzing ${bulkState.completed}/${bulkState.total}...`
                  : `AI Analyze All (${sectionsWithEvidenceNoContent})`}
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => navigate(`/audit/${audit.id}/analysis`)} className="gap-2 font-mono text-xs border-primary/30 text-primary hover:bg-primary/10">
              <Gauge className="w-3.5 h-3.5" />
              Design Intelligence
            </Button>
            <Button size="sm" onClick={() => navigate(`/audit/${audit.id}/report`)} className="gap-2 font-mono text-xs">
              <FileText className="w-3.5 h-3.5" />
              Generate Report
            </Button>
          </div>
        </div>
      </header>

      {bulkState.running && (
        <div className="bg-primary/10 border-b border-primary/20 px-4 py-2">
          <div className="container max-w-3xl flex items-center gap-3">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <div className="flex-1">
              <p className="text-xs font-mono text-primary">
                AI Analyzing: {bulkState.current} ({bulkState.completed}/{bulkState.total})
              </p>
              <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${bulkState.total > 0 ? (bulkState.completed / bulkState.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="container max-w-3xl py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-xl font-bold text-foreground tracking-tight">
            {audit.project_number}_{audit.dc_name}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {audit.revision} · {audit.location}
            {(audit as any).tier && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-primary/10 text-primary border border-primary/20">{(audit as any).tier}</span>}
          </p>

          <div className="grid grid-cols-3 gap-3 mt-5">
            {/* Progress Ring - Sections */}
            <div className="bg-card border border-border rounded-xl p-4 flex flex-col items-center">
              <div className="relative w-12 h-12">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                  <circle
                    cx="24" cy="24" r="20" fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${(requiredSections.length > 0 ? filledSections / requiredSections.length : 0) * 125.6} 125.6`}
                  />
                </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-foreground">
                  {filledSections}
                </span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground mt-2 tracking-wider">SECTIONS</span>
              <span className="text-[10px] text-muted-foreground">{filledSections}/{requiredSections.length}</span>
            </div>

            {/* Evidence Counter */}
            <div className="bg-card border border-border rounded-xl p-4 flex flex-col items-center">
              <div className="relative w-12 h-12">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                  <circle
                    cx="24" cy="24" r="20" fill="none"
                    stroke="hsl(var(--accent-foreground))"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.min((evidenceFiles.length / Math.max(sections.length, 1)) * 125.6, 125.6)} 125.6`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-foreground">
                  {evidenceFiles.length}
                </span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground mt-2 tracking-wider">EVIDENCE</span>
              <span className="text-[10px] text-muted-foreground">files captured</span>
            </div>

            {/* Status Badge */}
            <div className="bg-card border border-primary/20 rounded-xl p-4 flex flex-col items-center justify-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                audit.status === 'completed' ? 'bg-emerald-400/10' :
                audit.status === 'in-progress' ? 'bg-amber-400/10' : 'bg-muted/30'
              }`}>
                <div className={`w-3 h-3 rounded-full ${
                  audit.status === 'completed' ? 'bg-emerald-400' :
                  audit.status === 'in-progress' ? 'bg-amber-400 animate-pulse' : 'bg-muted-foreground'
                }`} />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground mt-2 tracking-wider">STATUS</span>
              <span className={`text-[11px] font-semibold uppercase ${
                audit.status === 'completed' ? 'text-emerald-400' :
                audit.status === 'in-progress' ? 'text-amber-400' : 'text-muted-foreground'
              }`}>{audit.status}</span>
            </div>
          </div>
        </motion.div>

        <SectionsList
          sections={sections}
          mediaFiles={mediaFiles}
          onSelect={setActiveSection}
          onCapture={setCaptureSection}
          onToggleRequired={handleToggleRequired}
        />

        {/* AI Image Classifier */}
        <ImageClassifier
          auditId={audit.id}
          sections={sections}
          organizationId={audit.organization_id}
          tier={audit.tier}
          evidenceFiles={evidenceFiles}
          currentSectionsData={(audit.sections as any[]) || []}
        />
      </main>

      {captureSection && (
        <EvidenceCapture
          auditId={audit.id}
          sectionId={captureSection.id}
          sectionTitle={captureSection.title}
          onClose={() => {
            setCaptureSection(null);
            queryClient.invalidateQueries({ queryKey: ['evidence', id] });
          }}
        />
      )}
    </div>
  );
};

export default AuditDetail;
