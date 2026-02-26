import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Camera, Video, X, Upload, Mic } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';

interface EvidenceCaptureProps {
  auditId: string;
  sectionId: string;
  sectionTitle: string;
  onClose: () => void;
}

export function EvidenceCapture({ auditId, sectionId, sectionTitle, onClose }: EvidenceCaptureProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const handleFileCapture = async (files: FileList | null, type: 'photo' | 'video') => {
    if (!files || !user || !profile?.organization_id) return;

    for (const file of Array.from(files)) {
      const fileExt = file.name.split('.').pop();
      const storagePath = `${profile.organization_id}/${auditId}/${crypto.randomUUID()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('evidence')
        .upload(storagePath, file);

      if (uploadError) {
        toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
        continue;
      }

      // Record in evidence_files table
      const { error: dbError } = await supabase.from('evidence_files').insert({
        audit_id: auditId,
        section_id: sectionId,
        file_name: file.name,
        file_type: type,
        storage_path: storagePath,
        file_size_bytes: file.size,
        uploaded_by: user.id,
      });

      if (dbError) {
        toast({ title: 'Error saving record', description: dbError.message, variant: 'destructive' });
      }
    }

    toast({ title: 'Evidence uploaded', description: `${files.length} file(s) uploaded successfully.` });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-end justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="bg-card border border-border rounded-xl p-6 w-full max-w-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-mono text-sm font-bold text-foreground">Capture Evidence</h3>
            <p className="text-[10px] font-mono text-muted-foreground mt-0.5">{sectionTitle}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => photoInputRef.current?.click()}
            className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <Camera className="w-6 h-6 text-primary" />
            <span className="font-mono text-[10px] text-foreground">Take Photo</span>
          </button>

          <button
            onClick={() => videoInputRef.current?.click()}
            className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <Video className="w-6 h-6 text-primary" />
            <span className="font-mono text-[10px] text-foreground">Record Video</span>
          </button>

          <button
            onClick={() => photoInputRef.current?.click()}
            className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all"
          >
            <Upload className="w-6 h-6 text-muted-foreground" />
            <span className="font-mono text-[10px] text-foreground">Upload File</span>
          </button>

          <button
            className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 opacity-50 cursor-not-allowed"
          >
            <Mic className="w-6 h-6 text-muted-foreground" />
            <span className="font-mono text-[10px] text-foreground">Audio Note</span>
            <span className="text-[8px] text-muted-foreground">Coming Soon</span>
          </button>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          multiple
          onChange={e => handleFileCapture(e.target.files, 'photo')}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          capture="environment"
          className="hidden"
          onChange={e => handleFileCapture(e.target.files, 'video')}
        />
      </motion.div>
    </motion.div>
  );
}
