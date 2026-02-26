import { Audit, MediaFile } from '@/types/audit';
import { TEMPLATE_SECTIONS, createEmptySection, REQUIRED_DOCUMENTS } from '@/data/template-sections';

let audits: Audit[] = [];
let listeners: (() => void)[] = [];

function notify() {
  listeners.forEach(l => l());
}

export function createAudit(
  projectNumber: string,
  dcName: string,
  preparedBy: string,
  location: string,
  selectedSectionIds: string[]
): Audit {
  const audit: Audit = {
    id: crypto.randomUUID(),
    projectNumber,
    dcName,
    revision: 'Rev 00',
    issueDate: new Date(),
    preparedBy,
    location,
    status: 'draft',
    executiveSummary: {
      overallPosition: '',
      keyStrengths: '',
      principalRisks: '',
      governanceConstraints: '',
      strategicImplications: '',
      recommendedPath: '',
      finalNote: '',
    },
    documentControl: {
      revision: '00',
      date: new Date().toLocaleDateString(),
      description: 'Initial audit',
      preparedBy,
      checkedBy: '',
    },
    documentsProvided: REQUIRED_DOCUMENTS.map(d => ({
      name: d.name,
      provided: false,
      notes: '',
    })),
    sections: TEMPLATE_SECTIONS
      .filter(t => selectedSectionIds.includes(t.id))
      .map(t => createEmptySection(t)),
    conclusion: {
      overallAssessment: '',
      tierAlignment: '',
      strategicOutlook: '',
    },
    mediaFiles: [],
  };
  audits = [...audits, audit];
  notify();
  return audit;
}

export function getAudits(): Audit[] {
  return audits;
}

export function getAudit(id: string): Audit | undefined {
  return audits.find(a => a.id === id);
}

export function updateSectionContent(
  auditId: string,
  sectionId: string,
  subsectionId: string,
  content: string
) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return {
      ...a,
      sections: a.sections.map(s => {
        if (s.id !== sectionId) return s;
        return {
          ...s,
          subsections: s.subsections.map(sub =>
            sub.id === subsectionId ? { ...sub, content } : sub
          ),
        };
      }),
    };
  });
  notify();
}

export function addMediaFile(auditId: string, sectionId: string, file: MediaFile) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return {
      ...a,
      mediaFiles: [...a.mediaFiles, file],
      sections: a.sections.map(s => {
        if (s.id !== sectionId) return s;
        return {
          ...s,
          subsections: s.subsections.map(sub => {
            if (sub.type === 'observations') {
              return { ...sub, evidence: [...sub.evidence, file.id] };
            }
            return sub;
          }),
        };
      }),
    };
  });
  notify();
}

export function updateAuditStatus(auditId: string, status: Audit['status']) {
  audits = audits.map(a => a.id === auditId ? { ...a, status } : a);
  notify();
}

export function updateExecutiveSummary(auditId: string, field: string, value: string) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return {
      ...a,
      executiveSummary: { ...a.executiveSummary, [field]: value },
    };
  });
  notify();
}

export function updateConclusion(auditId: string, field: string, value: string) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return { ...a, conclusion: { ...a.conclusion, [field]: value } };
  });
  notify();
}

export function updateDocumentProvided(auditId: string, index: number, provided: boolean, notes: string) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    const docs = [...a.documentsProvided];
    docs[index] = { ...docs[index], provided, notes };
    return { ...a, documentsProvided: docs };
  });
  notify();
}

export function subscribeToAudits(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
}

// Demo data
function initDemoData() {
  if (audits.length > 0) return;
  const allSections = TEMPLATE_SECTIONS.map(t => t.id);
  const demo = createAudit('MPT0001', 'Demo Data Centre', 'John Mitchell', 'Johannesburg, SA', allSections);
  demo.status = 'in-progress';
  // Add some demo observations
  if (demo.sections[0]) {
    demo.sections[0].subsections[0].content = 'Site located in industrial area with good road access. No flood plain exposure identified.';
    demo.sections[0].subsections[1].content = 'Low risk - site selection meets TIA-942 requirements for location and access.';
  }
  if (demo.sections[3]) {
    demo.sections[3].subsections[0].content = 'MV switchgear room inspected. Observed single incoming feed from utility.';
    demo.sections[3].subsections[1].content = 'High risk - single point of failure on utility feed. Does not meet Tier III concurrently maintainable requirement.';
    demo.sections[3].subsections[2].content = 'Engage utility provider to assess feasibility of second independent feed.';
  }
  audits = [demo];
}

initDemoData();
