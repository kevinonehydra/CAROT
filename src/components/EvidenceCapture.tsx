import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Camera, Video, X, Upload, Mic, Square, Loader2 } from 'lucide-react';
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
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const { user, profile } = useAuth();
  const { toast } = useToast();

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const uploadFile = async (file: File | Blob, fileName: string, type: 'photo' | 'video' | 'audio') => {
    if (!user || !profile?.organization_id) return;

    const fileExt = fileName.split('.').pop() || (type === 'audio' ? 'webm' : 'bin');
    const storagePath = `${profile.organization_id}/${auditId}/${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('evidence')
      .upload(storagePath, file);

    if (uploadError) {
      toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
      return false;
    }

    const { error: dbError } = await supabase.from('evidence_files').insert({
      audit_id: auditId,
      section_id: sectionId,
      file_name: fileName,
      file_type: type,
      storage_path: storagePath,
      file_size_bytes: file instanceof File ? file.size : (file as Blob).size,
      uploaded_by: user.id,
    });

    if (dbError) {
      toast({ title: 'Error saving record', description: dbError.message, variant: 'destructive' });
      return false;
    }
    return true;
  };

  const handleFileCapture = async (files: FileList | null, type: 'photo' | 'video') => {
    if (!files) return;
    for (const file of Array.from(files)) {
      await uploadFile(file, file.name, type);
    }
    toast({ title: 'Evidence uploaded', description: `${files.length} file(s) uploaded successfully.` });
    onClose();
  };

  // Audio recording - called directly from click handler
  const handleStartAudioRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 44100 },
      });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        chunksRef.current = [];
        const ext = mimeType.includes('webm') ? 'webm' : 'm4a';
        const fileName = `audio-note-${Date.now()}.${ext}`;

        toast({ title: 'Saving audio...', description: 'Uploading your audio note.' });
        const success = await uploadFile(blob, fileName, 'audio');
        if (success) {
          toast({ title: 'Audio note saved', description: `${recordingTime}s recording uploaded.` });
          onClose();
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      if (error instanceof Error && error.name === 'NotAllowedError') {
        toast({ title: 'Microphone denied', description: 'Please allow microphone access in browser settings.', variant: 'destructive' });
      } else {
        toast({ title: 'Audio error', description: 'Could not start audio recording.', variant: 'destructive' });
      }
    }
  };

  const handleStopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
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

        {isRecording ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center animate-pulse">
                <Mic className="w-8 h-8 text-destructive" />
              </div>
            </div>
            <p className="font-mono text-2xl text-foreground tabular-nums">{formatTime(recordingTime)}</p>
            <p className="text-[10px] font-mono text-muted-foreground">Recording audio note...</p>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleStopAudioRecording}
              className="gap-2 font-mono text-xs"
            >
              <Square className="w-3.5 h-3.5" />
              Stop & Save
            </Button>
          </div>
        ) : (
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
              onClick={() => uploadInputRef.current?.click()}
              className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all"
            >
              <Upload className="w-6 h-6 text-muted-foreground" />
              <span className="font-mono text-[10px] text-foreground">Upload File</span>
            </button>

            <button
              onClick={handleStartAudioRecording}
              className="bg-muted border border-border rounded-lg p-6 flex flex-col items-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all"
            >
              <Mic className="w-6 h-6 text-primary" />
              <span className="font-mono text-[10px] text-foreground">Audio Note</span>
            </button>
          </div>
        )}

        {/* Photo: opens camera on mobile */}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          multiple
          onChange={e => handleFileCapture(e.target.files, 'photo')}
        />
        {/* Video: opens camera on mobile */}
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          capture="environment"
          className="hidden"
          onChange={e => handleFileCapture(e.target.files, 'video')}
        />
        {/* Generic file upload */}
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*,video/*,application/pdf"
          className="hidden"
          multiple
          onChange={e => handleFileCapture(e.target.files, 'photo')}
        />
      </motion.div>
    </motion.div>
  );
}
