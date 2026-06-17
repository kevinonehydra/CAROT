import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Camera, Upload, Loader2, Eye, AlertTriangle, CheckCircle, XCircle, FolderInput, Trash2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TEMPLATE_SECTIONS } from '@/data/template-sections';
import { STANDARDS_BY_SECTION } from '@/data/standards-reference';
import type { AuditSection } from '@/data/template-sections';

interface ClassificationResult {
  classification: string;
  description: string;
  auditSection: string;
  condition: 'Good' | 'Acceptable' | 'Needs Attention' | 'Poor' | 'Critical';
  observations: string[];
  standardsRelevant: string[];
}

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'analyzing' | 'classified' | 'assigned' | 'error';
  result?: ClassificationResult;
  storagePath?: string;
  selectedSection?: string;
  error?: string;
}

interface ImageClassifierProps {
  auditId: string;
  sections?: AuditSection[];
  organizationId: string;
  tier?: string | null;
  evidenceFiles?: any[];
  currentSectionsData?: any[];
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

const SECTION_TITLES: Record<string, string> = {};
TEMPLATE_SECTIONS.forEach(s => { SECTION_TITLES[s.id] = s.title; });

const SUBSECTION_TYPE_TO_FIELD: Record<string, string> = {
  'observations': 'observations',
  'risk-assessment': 'riskAssessment',
  'short-term': 'shortTermRecommendations',
  'long-term': 'longTermRecommendations',
  'summary': 'summary',
};

export function ImageClassifier({ auditId, sections, organizationId, tier, evidenceFiles = [], currentSectionsData = [], onClassified }: ImageClassifierProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState({ current: '', completed: 0, total: 0 });

  const allSections = sections || TEMPLATE_SECTIONS.map(s => ({ ...s, subsections: [] }));

  const handleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newItems: ImageItem[] = files.map(file => ({
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending' as const,
    }));

    setImages(prev => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const classifyImage = async (item: ImageItem): Promise<ImageItem> => {
    try {
      // Use organizationId as first folder segment to match storage RLS policy
      const path = `${organizationId}/${auditId}/${Date.now()}_${item.file.name}`;
      const { error: uploadError } = await supabase.storage.from('evidence').upload(path, item.file);
      if (uploadError) throw uploadError;

      const { data: urlData } = await supabase.storage.from('evidence').createSignedUrl(path, 3600);
      const publicUrl = urlData?.signedUrl;
      if (!publicUrl) throw new Error('Failed to get evidence URL');

      const { data, error } = await supabase.functions.invoke('analyze-evidence', {
        body: { mode: 'classify', imageUrl: publicUrl },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const classification = data?.classification;
      if (!classification) throw new Error('No classification returned');

      onClassified?.(classification, publicUrl);

      return {
        ...item,
        status: 'classified',
        result: classification,
        storagePath: path,
        selectedSection: classification.auditSection,
      };
    } catch (err: any) {
      console.error('Classification error:', err);
      return { ...item, status: 'error', error: err.message || 'Classification failed' };
    }
  };

  const handleClassifyAll = async () => {
    const pending = images.filter(img => img.status === 'pending');
    if (!pending.length) return;

    setProcessing(true);
    toast({ title: '🤖 Classifying Images', description: `Processing ${pending.length} image(s)...` });

    for (const item of pending) {
      setImages(prev => prev.map(img => img.id === item.id ? { ...img, status: 'analyzing' } : img));
      const result = await classifyImage(item);
      setImages(prev => prev.map(img => img.id === item.id ? result : img));
    }

    setProcessing(false);
    toast({ title: '✅ Classification Complete', description: `Finished processing ${pending.length} image(s).` });
  };

  const handleAssignAll = async () => {
    const classified = images.filter(img => img.status === 'classified' && img.selectedSection && img.storagePath);
    if (!classified.length) return;

    setProcessing(true);

    const inserts = classified.map(img => ({
      audit_id: auditId,
      section_id: img.selectedSection!,
      storage_path: img.storagePath!,
      file_name: img.file.name,
      file_type: 'photo',
      file_size_bytes: img.file.size,
      caption: img.result ? `${img.result.classification} — ${img.result.condition}` : undefined,
    }));

    const { error } = await supabase.from('evidence_files').insert(inserts);
    if (error) {
      toast({ title: 'Assignment Failed', description: error.message, variant: 'destructive' });
    } else {
      setImages(prev => prev.map(img =>
        classified.find(c => c.id === img.id) ? { ...img, status: 'assigned' } : img
      ));
      queryClient.invalidateQueries({ queryKey: ['evidence', auditId] });
      toast({ title: '✅ All Evidence Assigned', description: `${classified.length} image(s) assigned to their sections.` });
    }
    setProcessing(false);
  };

  /** After assigning images, run AI analysis on each section that received new evidence to generate worded reports */
  const handleGenerateReports = async () => {
    // Gather which sections had images assigned
    const assignedImages = images.filter(img => img.status === 'assigned');
    const sectionIds = [...new Set(assignedImages.map(img => img.selectedSection!))];

    if (sectionIds.length === 0) {
      toast({ title: 'No sections to analyze', description: 'Assign images to sections first.', variant: 'destructive' });
      return;
    }

    setGenerating(true);
    setGenProgress({ current: '', completed: 0, total: sectionIds.length });
    toast({ title: '🤖 Generating Reports', description: `Analyzing ${sectionIds.length} section(s) with AI...` });

    // Re-fetch evidence files to include newly assigned ones
    const { data: latestEvidence } = await supabase.from('evidence_files').select('*').eq('audit_id', auditId);
    const allEvidence = latestEvidence || evidenceFiles;

    // Re-fetch latest audit data
    const { data: latestAudit } = await supabase.from('audits').select('sections').eq('id', auditId).single();
    let updatedSections = [...((latestAudit?.sections as any[]) || currentSectionsData)];

    let successCount = 0;

    for (const sectionId of sectionIds) {
      const section = allSections.find((s: any) => s.id === sectionId);
      if (!section) continue;

      setGenProgress(prev => ({ ...prev, current: section.title }));

      try {
        // Get evidence URLs for this section
        const sectionEvidence = allEvidence.filter((ef: any) => ef.section_id === sectionId);
        const imageUrls: string[] = [];
        for (const ef of sectionEvidence) {
          if (ef.file_type === 'photo' || ef.file_type === 'video') {
            const { data: urlData } = await supabase.storage.from('evidence').createSignedUrl(ef.storage_path, 3600);
            if (urlData?.signedUrl) imageUrls.push(urlData.signedUrl);
          }
        }

        const sectionStandards = STANDARDS_BY_SECTION[sectionId];
        const standards = sectionStandards?.requirements || [];

        const { data, error } = await supabase.functions.invoke('analyze-evidence', {
          body: {
            auditId,
            sectionId,
            sectionTitle: section.title,
            standards,
            evidenceUrls: imageUrls,
            tier: tier || null,
          },
        });

        if (error) throw error;
        if (data?.error) throw new Error(data.error);

        const findings = data?.findings;
        if (findings) {
          updatedSections = updatedSections.map((s: any) => {
            if (s.id !== sectionId) return s;
            return {
              ...s,
              standardsCited: findings.standardsCited || [],
              subsections: s.subsections.map((sub: any) => {
                const fieldKey = SUBSECTION_TYPE_TO_FIELD[sub.type];
                if (fieldKey && findings[fieldKey]) {
                  return { ...sub, content: findings[fieldKey] };
                }
                return sub;
              }),
            };
          });
          successCount++;
        }
      } catch (err: any) {
        console.error(`AI analysis failed for ${section.title}:`, err);
      }

      setGenProgress(prev => ({ ...prev, completed: prev.completed + 1 }));
    }

    // Persist all updates
    if (successCount > 0) {
      const { error } = await supabase.from('audits').update({ sections: updatedSections }).eq('id', auditId);
      if (error) {
        toast({ title: 'Save Failed', description: error.message, variant: 'destructive' });
      } else {
        queryClient.invalidateQueries({ queryKey: ['audit', auditId] });
      }
    }

    setGenerating(false);
    setGenProgress({ current: '', completed: 0, total: 0 });
    toast({
      title: successCount > 0 ? '✅ Reports Generated' : '❌ Report Generation Failed',
      description: `Generated worded reports for ${successCount}/${sectionIds.length} sections.`,
    });
  };

  const updateSection = (id: string, sectionId: string) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, selectedSection: sectionId } : img));
  };

  const pendingCount = images.filter(i => i.status === 'pending').length;
  const analyzingCount = images.filter(i => i.status === 'analyzing').length;
  const classifiedCount = images.filter(i => i.status === 'classified').length;
  const assignedCount = images.filter(i => i.status === 'assigned').length;
  const errorCount = images.filter(i => i.status === 'error').length;
  const totalProcessed = classifiedCount + assignedCount + errorCount;
  const progressPct = images.length > 0 ? Math.round((totalProcessed / images.length) * 100) : 0;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-mono flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          AI Image Classifier & Auto-Assign
        </CardTitle>
        <p className="text-[10px] text-muted-foreground">
          Upload multiple images — the AI will identify each and assign them to the correct audit sections.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelect}
            className="hidden"
            disabled={processing || generating}
          />
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-3">
              <Camera className="w-5 h-5 text-muted-foreground" />
              <Upload className="w-5 h-5 text-muted-foreground" />
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              Select multiple images or take photos
            </span>
          </div>
        </label>

        {/* Progress & Actions */}
        {images.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
              <span>{images.length} image(s) · {pendingCount} pending · {classifiedCount} classified · {assignedCount} assigned{errorCount > 0 ? ` · ${errorCount} failed` : ''}</span>
              {(analyzingCount > 0 || generating) && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
            </div>
            {(analyzingCount > 0 || totalProcessed > 0) && (
              <Progress value={progressPct} className="h-1.5" />
            )}

            {/* Generation progress */}
            {generating && (
              <div className="space-y-1.5">
                <Progress value={genProgress.total > 0 ? Math.round((genProgress.completed / genProgress.total) * 100) : 0} className="h-1.5" />
                <p className="text-[10px] font-mono text-primary">
                  Generating report for: {genProgress.current} ({genProgress.completed}/{genProgress.total})
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {pendingCount > 0 && (
                <Button size="sm" onClick={handleClassifyAll} disabled={processing || generating} className="gap-2 font-mono text-xs">
                  {processing && analyzingCount > 0 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                  Classify {pendingCount} Image{pendingCount > 1 ? 's' : ''}
                </Button>
              )}
              {classifiedCount > 0 && (
                <Button size="sm" onClick={handleAssignAll} disabled={processing || generating} variant="secondary" className="gap-2 font-mono text-xs">
                  <FolderInput className="w-3.5 h-3.5" />
                  Assign {classifiedCount} to Sections
                </Button>
              )}
              {assignedCount > 0 && !generating && (
                <Button size="sm" onClick={handleGenerateReports} disabled={processing || generating} variant="default" className="gap-2 font-mono text-xs bg-primary">
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Reports ({assignedCount} images)
                </Button>
              )}
              {images.length > 0 && !processing && !generating && (
                <Button size="sm" variant="ghost" onClick={() => setImages([])} className="gap-2 font-mono text-xs text-muted-foreground">
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Image Grid */}
        <AnimatePresence>
          {images.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {images.map(img => {
                const ConditionIcon = img.result ? (conditionIcons[img.result.condition] || Eye) : Eye;
                return (
                  <motion.div
                    key={img.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`rounded-lg border overflow-hidden ${
                      img.status === 'assigned' ? 'border-emerald-500/30 bg-emerald-500/5' :
                      img.status === 'error' ? 'border-destructive/30 bg-destructive/5' :
                      'border-border'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative h-28">
                      <img src={img.previewUrl} alt="Evidence photo pending equipment classification" className="w-full h-full object-cover" />
                      {img.status === 'analyzing' && (
                        <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                          <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        </div>
                      )}
                      {img.status === 'assigned' && (
                        <div className="absolute top-1.5 right-1.5">
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        </div>
                      )}
                      {!processing && !generating && img.status !== 'assigned' && (
                        <button
                          onClick={() => removeImage(img.id)}
                          className="absolute top-1.5 left-1.5 rounded-full bg-background/80 p-1 hover:bg-destructive/20 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-2 space-y-1.5">
                      <p className="text-[10px] font-mono text-muted-foreground truncate">{img.file.name}</p>

                      {img.status === 'error' && (
                        <p className="text-[10px] text-destructive">{img.error}</p>
                      )}

                      {img.result && (
                        <>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-mono font-bold text-foreground truncate">{img.result.classification}</span>
                            <Badge variant="outline" className={`text-[9px] shrink-0 ${conditionColors[img.result.condition] || ''}`}>
                              <ConditionIcon className="w-2.5 h-2.5 mr-0.5" />
                              {img.result.condition}
                            </Badge>
                          </div>
                          {img.status !== 'assigned' && (
                            <Select
                              value={img.selectedSection || ''}
                              onValueChange={(val) => updateSection(img.id, val)}
                            >
                              <SelectTrigger className="h-7 text-[10px] font-mono">
                                <SelectValue placeholder="Section..." />
                              </SelectTrigger>
                              <SelectContent>
                                {allSections.map((s: any) => (
                                  <SelectItem key={s.id} value={s.id} className="text-[10px] font-mono">
                                    {s.number ? `${s.number}. ` : ''}{s.title}
                                    {s.id === img.result?.auditSection && ' ⭐'}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          {img.status === 'assigned' && (
                            <div className="flex items-center gap-1 text-emerald-500 text-[10px] font-mono">
                              <CheckCircle className="w-3 h-3" />
                              {SECTION_TITLES[img.selectedSection!] || img.selectedSection}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}