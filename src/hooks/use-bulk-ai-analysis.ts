import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { STANDARDS_BY_SECTION } from '@/data/standards-reference';
import type { AuditSection } from '@/data/template-sections';

const SUBSECTION_TYPE_TO_FIELD: Record<string, string> = {
  'observations': 'observations',
  'risk-assessment': 'riskAssessment',
  'short-term': 'shortTermRecommendations',
  'long-term': 'longTermRecommendations',
  'summary': 'summary',
};

interface BulkAnalysisState {
  running: boolean;
  current: string;
  completed: number;
  total: number;
}

export function useBulkAIAnalysis(auditId: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [state, setState] = useState<BulkAnalysisState>({
    running: false,
    current: '',
    completed: 0,
    total: 0,
  });

  const runBulkAnalysis = async (
    sections: AuditSection[],
    evidenceFiles: any[],
    currentSectionsData: any[],
    tier?: string | null
  ) => {
    // Find sections that have evidence but no content
    const sectionsToAnalyze = sections.filter(section => {
      if ((section as any).notRequired) return false;
      const hasEvidence = evidenceFiles.some(ef => ef.section_id === section.id);
      const hasContent = section.subsections.some(sub => sub.content.trim() !== '');
      return hasEvidence && !hasContent;
    });

    if (sectionsToAnalyze.length === 0) {
      toast({
        title: 'Nothing to analyze',
        description: 'All sections with evidence already have content, or no evidence has been captured yet.',
      });
      return;
    }

    setState({ running: true, current: '', completed: 0, total: sectionsToAnalyze.length });
    toast({
      title: '🤖 Bulk AI Analysis Started',
      description: `Analyzing ${sectionsToAnalyze.length} section(s) with evidence...`,
    });

    let successCount = 0;
    let updatedSections = [...currentSectionsData];

    for (const section of sectionsToAnalyze) {
      setState(prev => ({ ...prev, current: section.title }));

      try {
        // Get evidence URLs for this section
        const sectionEvidence = evidenceFiles.filter((ef: any) => ef.section_id === section.id);
        const imageUrls: string[] = [];
        for (const ef of sectionEvidence) {
          if (ef.file_type === 'photo' || ef.file_type === 'video') {
            const { data: urlData } = await supabase.storage.from('evidence').createSignedUrl(ef.storage_path, 3600);
            if (urlData?.signedUrl) imageUrls.push(urlData.signedUrl);
          }
        }

        const sectionStandards = STANDARDS_BY_SECTION[section.id];
        const standards = sectionStandards?.requirements || [];

        const { data, error } = await supabase.functions.invoke('analyze-evidence', {
          body: {
            auditId,
            sectionId: section.id,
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
            if (s.id !== section.id) return s;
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
        // Continue with other sections
      }

      setState(prev => ({ ...prev, completed: prev.completed + 1 }));
    }

    // Persist all updates in one go
    if (successCount > 0) {
      const { error } = await supabase
        .from('audits')
        .update({ sections: updatedSections })
        .eq('id', auditId);

      if (error) {
        toast({ title: 'Save Failed', description: error.message, variant: 'destructive' });
      } else {
        queryClient.invalidateQueries({ queryKey: ['audit', auditId] });
      }
    }

    setState({ running: false, current: '', completed: 0, total: 0 });

    toast({
      title: successCount > 0 ? '✅ Bulk Analysis Complete' : '❌ Analysis Failed',
      description: `Generated AI write-ups for ${successCount}/${sectionsToAnalyze.length} sections.`,
    });
  };

  return { state, runBulkAnalysis };
}
