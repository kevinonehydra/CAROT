export interface AuditRoom {
  id: string;
  name: string;
  description: string;
  evidenceCount: number;
  status: 'pending' | 'in-progress' | 'completed';
  mediaFiles: MediaFile[];
}

export interface MediaFile {
  id: string;
  type: 'video' | 'photo' | 'audio';
  url: string;
  thumbnail?: string;
  timestamp: Date;
  roomId: string;
  fileName: string;
}

export interface ChecklistItem {
  id: string;
  category: string;
  standard: 'uptime' | 'tia-942' | 'both';
  title: string;
  description: string;
  tier?: string;
  status: 'not-checked' | 'compliant' | 'non-compliant' | 'partial' | 'na';
  notes: string;
  evidence: MediaFile[];
}

export interface Audit {
  id: string;
  name: string;
  facilityName: string;
  location: string;
  date: Date;
  auditor: string;
  status: 'draft' | 'in-progress' | 'completed';
  rooms: AuditRoom[];
  checklist: ChecklistItem[];
  overallScore?: number;
}

export type ComplianceStatus = ChecklistItem['status'];

export const STANDARD_ROOMS = [
  'Server Room / White Space',
  'Power Distribution Room',
  'UPS Room',
  'Generator Room',
  'Battery Room',
  'Cooling / CRAC / CRAH Room',
  'Network Operations Center (NOC)',
  'Loading Dock',
  'Entrance / Security Lobby',
  'Fire Suppression Room',
  'Electrical Switchgear Room',
  'Cable Management / Pathways',
  'Fuel Storage Area',
  'Roof (HVAC / Cooling Towers)',
  'Building Exterior',
];
