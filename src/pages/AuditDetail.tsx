import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Camera, FileText, Shield } from 'lucide-react';
import { SectionsList } from '@/components/SectionsList';
import { SectionEditor } from '@/components/SectionEditor';
import { EvidenceCapture } from '@/components/EvidenceCapture';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AuditSection } from '@/data/template-sections';

const AuditDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState<AuditSection | null>(null);
  const [captureSection, setCaptureSection] = useState<AuditSection | null>(null);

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
      const sections = (audit.sections as any[]).map((s: any) => {
        if (s.id !== sectionId) return s;
        return {
          ...s,
          subsections: s.subsections.map((sub: any) =>
            sub.id === subsectionId ? { ...sub, content } : sub
          ),
        };
      });
      const { error } = await supabase
        .from('audits')
        .update({ sections })
        .eq('id', audit.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audit', id] });
    },
  });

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
  const filledSections = sections.filter(s =>
    s.subsections.some(sub => sub.content.trim() !== '')
  ).length;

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

  if (activeSection) {
    return (
      <SectionEditor
        auditId={audit.id}
        section={activeSection}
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
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Button>
          <Button size="sm" onClick={() => navigate(`/audit/${audit.id}/report`)} className="gap-2 font-mono text-xs">
            <FileText className="w-3.5 h-3.5" />
            Generate Report
          </Button>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="font-mono text-lg font-bold text-foreground">
            {audit.project_number}_{audit.dc_name}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{audit.revision} · {audit.location}</p>

          <div className="flex gap-4 mt-4 text-[10px] font-mono tracking-wider">
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">SECTIONS</span>
              <span className="ml-2 text-foreground font-bold">{filledSections}/{sections.length}</span>
            </div>
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">EVIDENCE</span>
              <span className="ml-2 text-foreground font-bold">{evidenceFiles.length}</span>
            </div>
            <div className="bg-card border border-primary/20 rounded px-3 py-2">
              <span className="text-primary">STATUS</span>
              <span className="ml-2 text-foreground font-bold uppercase">{audit.status}</span>
            </div>
          </div>
        </motion.div>

        <SectionsList
          sections={sections}
          mediaFiles={mediaFiles}
          onSelect={setActiveSection}
          onCapture={setCaptureSection}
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
