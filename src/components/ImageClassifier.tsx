import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Camera, Upload, Loader2, Eye, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

export function ImageClassifier({ auditId, onClassified }: ImageClassifierProps) {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ClassificationResult | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setResult(null);
    setAnalyzing(true);

    try {
      // Upload to storage
      const path = `${auditId}/classify/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage.from('evidence').upload(path, file);
      if (uploadError) throw uploadError;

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
      onClassified?.(classification, publicUrl);
      toast({ title: '✅ Image Classified', description: `Identified: ${classification.classification}` });
    } catch (err: any) {
      console.error('Classification error:', err);
      toast({ title: 'Classification Failed', description: err.message || 'Unknown error', variant: 'destructive' });
    } finally {
      setAnalyzing(false);
    }
  };

  const ConditionIcon = result ? conditionIcons[result.condition] || Eye : Eye;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          AI Image Classifier
        </CardTitle>
        <p className="text-[10px] text-muted-foreground">
          Upload an image and the AI will identify the equipment, classify it, and cite relevant standards.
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
              <span className="text-xs font-mono text-primary">Analyzing...</span>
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

              {/* Audit Section */}
              <div className="bg-muted/30 rounded px-3 py-2">
                <span className="text-[10px] font-mono text-muted-foreground">AUDIT SECTION: </span>
                <span className="text-xs font-mono text-primary">{result.auditSection}</span>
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
