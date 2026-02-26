import { useState, useSyncExternalStore } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Camera, FileText, Shield, Layers } from 'lucide-react';
import { getAudit, subscribeToAudits, getAudits } from '@/lib/audit-store';
import { SectionsList } from '@/components/SectionsList';
import { SectionEditor } from '@/components/SectionEditor';
import { EvidenceCapture } from '@/components/EvidenceCapture';
import { AuditSection } from '@/data/template-sections';

const AuditDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('sections');
  const [activeSection, setActiveSection] = useState<AuditSection | null>(null);
  const [captureSection, setCaptureSection] = useState<AuditSection | null>(null);

  useSyncExternalStore(subscribeToAudits, getAudits);
  const audit = id ? getAudit(id) : undefined;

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

  const filledSections = audit.sections.filter(s =>
    s.subsections.some(sub => sub.content.trim() !== '')
  ).length;

  if (activeSection) {
    return (
      <SectionEditor
        audit={audit}
        section={activeSection}
        onBack={() => setActiveSection(null)}
        onCapture={() => setCaptureSection(activeSection)}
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
            {audit.projectNumber}_{audit.dcName}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{audit.revision} · {audit.location}</p>

          <div className="flex gap-4 mt-4 text-[10px] font-mono tracking-wider">
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">SECTIONS</span>
              <span className="ml-2 text-foreground font-bold">{filledSections}/{audit.sections.length}</span>
            </div>
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">EVIDENCE</span>
              <span className="ml-2 text-foreground font-bold">{audit.mediaFiles.length}</span>
            </div>
            <div className="bg-card border border-primary/20 rounded px-3 py-2">
              <span className="text-primary">STATUS</span>
              <span className="ml-2 text-foreground font-bold uppercase">{audit.status}</span>
            </div>
          </div>
        </motion.div>

        <SectionsList
          sections={audit.sections}
          mediaFiles={audit.mediaFiles}
          onSelect={setActiveSection}
          onCapture={setCaptureSection}
        />
      </main>

      {captureSection && (
        <EvidenceCapture
          auditId={audit.id}
          sectionId={captureSection.id}
          sectionTitle={captureSection.title}
          onClose={() => setCaptureSection(null)}
        />
      )}
    </div>
  );
};

export default AuditDetail;
