import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, Upload, Loader2, Eye, AlertTriangle, CheckCircle, XCircle, FolderInput } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TEMPLATE_SECTIONS } from '@/data/template-sections';
import type { AuditSection } from '@/data/template-sections';

interface ClassificationResult {
  classification: string;
  description: string;
  auditSection: string;
  condition: 'Good' | 'Acceptable' | 'Needs Attention' | 'Poor' | 'Critical';
  observations: string[];
  standardsRelevant: string[];
}

interface ImageClassifierProps {
  auditId: string;
  sections?: AuditSection[];
  onClassified?: (result: ClassificationResult, imageUrl: string) => void;
}

const conditionColors: Record<string, string> = {
  'Good': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'Acceptable': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Needs Attention': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'Poor': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Critical': 'bg-destructive/10 text-destructive border-destructive/20',
};

const conditionIcons: Record<string, typeof CheckCircle> = {
  'Good': CheckCircle,
  'Acceptable': CheckCircle,
  'Needs Attention': AlertTriangle,
  'Poor': AlertTriangle,
  'Critical': XCircle,
};

// Build a lookup from section ID to title
const SECTION_TITLES: Record<string, string> = {};
TEMPLATE_SECTIONS.forEach(s => { SECTION_TITLES[s.id] = s.title; });

export function ImageClassifier({ auditId, sections, onClassified }: ImageClassifierProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [analyzing, setAnalyzing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [assigned, setAssigned] = useState(false);

  // All available sections: template + any custom sections from the audit
  const allSections = sections || TEMPLATE_SECTIONS.map(s => ({ ...s, subsections: [] }));

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setResult(null);
    setAssigned(false);
    setSelectedSection(null);
    setAnalyzing(true);
    setFileName(file.name);
    setFileSize(file.size);

    try {
      // Upload to storage
      const path = `${auditId}/classify/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage.from('evidence').upload(path, file);
      if (uploadError) throw uploadError;
      setStoragePath(path);

      const { data: urlData } = supabase.storage.from('evidence').getPublicUrl(path);
      const publicUrl = urlData?.publicUrl;
      if (!publicUrl) throw new Error('Failed to get public URL');

      // Call classify endpoint
      const { data, error } = await supabase.functions.invoke('analyze-evidence', {
        body: { mode: 'classify', imageUrl: publicUrl },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const classification = data?.classification;
      if (!classification) throw new Error('No classification returned');

      setResult(classification);
      // Pre-select the AI-suggested section
      setSelectedSection(classification.auditSection);
      onClassified?.(classification, publicUrl);
      toast({ title: '✅ Image Classified', description: `Identified: ${classification.classification} → ${SECTION_TITLES[classification.auditSection] || classification.auditSection}` });
    } catch (err: any) {
      console.error('Classification error:', err);
      toast({ title: 'Classification Failed', description: err.message || 'Unknown error', variant: 'destructive' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAssignToSection = async () => {
    if (!selectedSection || !storagePath || !fileName) return;
    setAssigning(true);
    try {
      // Insert evidence_files record linking this image to the selected section
      const { error } = await supabase.from('evidence_files').insert({
        audit_id: auditId,
        section_id: selectedSection,
        storage_path: storagePath,
        file_name: fileName,
        file_type: 'photo',
        file_size_bytes: fileSize,
        caption: result ? `${result.classification} — ${result.condition}` : undefined,
      });
      if (error) throw error;

      setAssigned(true);
      queryClient.invalidateQueries({ queryKey: ['evidence', auditId] });
      toast({
        title: '✅ Evidence Assigned',
        description: `Image added to "${SECTION_TITLES[selectedSection] || selectedSection}"`,
      });
    } catch (err: any) {
      toast({ title: 'Assignment Failed', description: err.message, variant: 'destructive' });
    } finally {
      setAssigning(false);
    }
  };

  const ConditionIcon = result ? conditionIcons[result.condition] || Eye : Eye;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          AI Image Classifier & Auto-Assign
        </CardTitle>
        <p className="text-[10px] text-muted-foreground">
          Upload an image — the AI will identify it and assign it to the correct audit section automatically.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
            disabled={analyzing}
          />
          {analyzing ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="text-xs font-mono text-primary">Analyzing & classifying...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="flex gap-3">
                <Camera className="w-5 h-5 text-muted-foreground" />
                <Upload className="w-5 h-5 text-muted-foreground" />
              </div>
              <span className="text-xs font-mono text-muted-foreground">Take photo or upload image</span>
            </div>
          )}
        </label>

        {/* Preview */}
        {previewUrl && (
          <div className="rounded-lg overflow-hidden border border-border">
            <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover" />
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Classification Header */}
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-sm font-bold text-foreground">{result.classification}</h3>
                <Badge variant="outline" className={conditionColors[result.condition] || ''}>
                  <ConditionIcon className="w-3 h-3 mr-1" />
                  {result.condition}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-xs text-foreground">{result.description}</p>

              {/* Section Assignment */}
              <div className="bg-muted/30 rounded-lg p-3 space-y-2 border border-border">
                <div className="flex items-center gap-2">
                  <FolderInput className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Assign to Section</span>
                </div>
                <Select
                  value={selectedSection || ''}
                  onValueChange={setSelectedSection}
                  disabled={assigned}
                >
                  <SelectTrigger className="h-8 text-xs font-mono">
                    <SelectValue placeholder="Select section..." />
                  </SelectTrigger>
                  <SelectContent>
                    {allSections.map((s: any) => (
                      <SelectItem key={s.id} value={s.id} className="text-xs font-mono">
                        {s.number ? `${s.number}. ` : ''}{s.title}
                        {s.id === result.auditSection && ' ⭐ AI suggested'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {!assigned ? (
                  <Button
                    size="sm"
                    onClick={handleAssignToSection}
                    disabled={!selectedSection || assigning}
                    className="w-full gap-2 font-mono text-xs"
                  >
                    {assigning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FolderInput className="w-3.5 h-3.5" />}
                    {assigning ? 'Assigning...' : 'Assign Evidence to Section'}
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-500 text-xs font-mono">
                    <CheckCircle className="w-4 h-4" />
                    Assigned to {SECTION_TITLES[selectedSection!] || selectedSection}
                  </div>
                )}
              </div>

              {/* Observations */}
              {result.observations?.length > 0 && (
                <div>
                  <p className="text-[10px] font-mono text-muted-foreground mb-1">OBSERVATIONS</p>
                  <ul className="space-y-1">
                    {result.observations.map((obs, i) => (
                      <li key={i} className="text-xs text-foreground flex gap-2">
                        <span className="text-primary">•</span>
                        {obs}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Standards */}
              {result.standardsRelevant?.length > 0 && (
                <div>
                  <p className="text-[10px] font-mono text-muted-foreground mb-1">APPLICABLE STANDARDS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.standardsRelevant.map((std, i) => (
                      <Badge key={i} variant="outline" className="text-[10px] font-mono">
                        {std}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
