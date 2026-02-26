import { AuditSection } from '@/data/template-sections';

export interface MediaFile {
  id: string;
  type: 'video' | 'photo' | 'audio';
  url: string;
  thumbnail?: string;
  timestamp: Date;
  sectionId: string;
  fileName: string;
}

export interface Audit {
  id: string;
  projectNumber: string;
  dcName: string;
  revision: string;
  issueDate: Date;
  preparedBy: string;
  location: string;
  status: 'draft' | 'in-progress' | 'completed';
  // Template sections
  executiveSummary: {
    overallPosition: string;
    keyStrengths: string;
    principalRisks: string;
    governanceConstraints: string;
    strategicImplications: string;
    recommendedPath: string;
    finalNote: string;
  };
  documentControl: {
    revision: string;
    date: string;
    description: string;
    preparedBy: string;
    checkedBy: string;
  };
  documentsProvided: { name: string; provided: boolean; notes: string }[];
  sections: AuditSection[];
  conclusion: {
    overallAssessment: string;
    tierAlignment: string;
    strategicOutlook: string;
  };
  mediaFiles: MediaFile[];
}

export type { AuditSection } from '@/data/template-sections';
