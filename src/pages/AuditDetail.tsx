import { useState, useSyncExternalStore } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Camera, Video, FileText, Shield } from 'lucide-react';
import { getAudit, subscribeToAudits, getAudits } from '@/lib/audit-store';
import { RoomsList } from '@/components/RoomsList';
import { ChecklistView } from '@/components/ChecklistView';
import { EvidenceCapture } from '@/components/EvidenceCapture';

const AuditDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rooms');
  const [captureRoomId, setCaptureRoomId] = useState<string | null>(null);

  // Subscribe to store changes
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

  const checked = audit.checklist.filter(c => c.status !== 'not-checked').length;
  const compliant = audit.checklist.filter(c => c.status === 'compliant').length;
  const nonCompliant = audit.checklist.filter(c => c.status === 'non-compliant').length;
  const totalEvidence = audit.rooms.reduce((acc, r) => acc + r.evidenceCount, 0);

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
        {/* Audit Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="font-mono text-lg font-bold text-foreground">{audit.name}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{audit.facilityName} · {audit.location}</p>

          {/* Quick Stats */}
          <div className="flex gap-4 mt-4 text-[10px] font-mono tracking-wider">
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">CHECKED</span>
              <span className="ml-2 text-foreground font-bold">{checked}/{audit.checklist.length}</span>
            </div>
            <div className="bg-card border border-success/20 rounded px-3 py-2">
              <span className="text-success">PASS</span>
              <span className="ml-2 text-foreground font-bold">{compliant}</span>
            </div>
            {nonCompliant > 0 && (
              <div className="bg-card border border-destructive/20 rounded px-3 py-2">
                <span className="text-destructive">FAIL</span>
                <span className="ml-2 text-foreground font-bold">{nonCompliant}</span>
              </div>
            )}
            <div className="bg-card border border-border rounded px-3 py-2">
              <span className="text-muted-foreground">EVIDENCE</span>
              <span className="ml-2 text-foreground font-bold">{totalEvidence}</span>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full bg-card border border-border">
            <TabsTrigger value="rooms" className="flex-1 font-mono text-xs">
              <Camera className="w-3 h-3 mr-1.5" />
              Rooms
            </TabsTrigger>
            <TabsTrigger value="checklist" className="flex-1 font-mono text-xs">
              <Shield className="w-3 h-3 mr-1.5" />
              Checklist
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rooms" className="mt-4">
            <RoomsList
              rooms={audit.rooms}
              onCapture={(roomId) => setCaptureRoomId(roomId)}
            />
          </TabsContent>

          <TabsContent value="checklist" className="mt-4">
            <ChecklistView auditId={audit.id} checklist={audit.checklist} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Evidence Capture Modal */}
      <AnimatePresence>
        {captureRoomId && (
          <EvidenceCapture
            auditId={audit.id}
            roomId={captureRoomId}
            roomName={audit.rooms.find(r => r.id === captureRoomId)?.name || ''}
            onClose={() => setCaptureRoomId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AuditDetail;
