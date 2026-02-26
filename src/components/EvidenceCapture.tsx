import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Camera, Video, X, Upload, Mic } from 'lucide-react';
import { addMediaToRoom } from '@/lib/audit-store';
import { MediaFile } from '@/types/audit';

interface EvidenceCaptureProps {
  auditId: string;
  roomId: string;
  roomName: string;
  onClose: () => void;
}

export function EvidenceCapture({ auditId, roomId, roomName, onClose }: EvidenceCaptureProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleFileCapture = (files: FileList | null, type: 'photo' | 'video') => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const mediaFile: MediaFile = {
        id: crypto.randomUUID(),
        type: type === 'photo' ? 'photo' : 'video',
        url: URL.createObjectURL(file),
        timestamp: new Date(),
        roomId,
        fileName: file.name,
      };
      addMediaToRoom(auditId, roomId, mediaFile);
    });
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
            <p className="text-[10px] font-mono text-muted-foreground mt-0.5">{roomName}</p>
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
            onClick={() => {}}
            className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all opacity-50"
          >
            <Mic className="w-6 h-6 text-muted-foreground" />
            <span className="font-mono text-[10px] text-foreground">Audio Note</span>
            <span className="text-[8px] text-muted-foreground">Coming Soon</span>
          </button>
        </div>

        {/* Hidden file inputs */}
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
