// MPT Audit Template Sections

// Each audit area from the MPT template has subsections:
// - Site Observations
// - Risk Assessment  
// - Recommended Actions (Short-Term + Medium to Long-Term)
// - Overall Site Summary

export interface AuditSection {
  id: string;
  number: number;
  title: string;
  subsections: AuditSubsection[];
}

export interface AuditSubsection {
  id: string;
  title: string;
  type: 'observations' | 'risk-assessment' | 'short-term' | 'long-term' | 'summary';
  content: string;
  evidence: string[]; // media file IDs
}

// The 28 audit areas from the MPT template
export const TEMPLATE_SECTIONS: Omit<AuditSection, 'subsections'>[] = [
  { id: 'site-selection', number: 5, title: 'Site Selection & Location Assessment' },
  { id: 'perimeter', number: 6, title: 'Perimeter Security & Fencing' },
  { id: 'overall-site', number: 7, title: 'Overall Site Layout & Grounds' },
  { id: 'mv-area', number: 8, title: 'Medium Voltage Switchgear Area' },
  { id: 'transformer', number: 9, title: 'Electrical Transformer Area' },
  { id: 'avr', number: 10, title: 'Automatic Voltage Regulator Area' },
  { id: 'generator', number: 11, title: 'Standby Generator Area' },
  { id: 'fuel', number: 12, title: 'Fuel Storage & Supply Area' },
  { id: 'mep-water', number: 13, title: 'Mechanical, Electrical & Plumbing Water Storage' },
  { id: 'fire-water', number: 14, title: 'Fire Suppression Water Storage' },
  { id: 'water-treatment', number: 15, title: 'Water Treatment & Filtration' },
  { id: 'outdoor-cooling', number: 16, title: 'Outdoor Cooling Plant Area' },
  { id: 'condenser-dx', number: 17, title: 'Condenser & Direct Expansion Cooling Area' },
  { id: 'main-reception', number: 18, title: 'Main Reception & Access Control' },
  { id: 'passage-ways', number: 19, title: 'Internal Passage Ways & Corridors' },
  { id: 'data-halls', number: 20, title: 'Data Hall(s) / Server Rooms' },
  { id: 'data-hall-mechanical', number: 21, title: 'Data Hall Mechanical & Cooling Area' },
  { id: 'mmr', number: 22, title: 'Meet-Me Room / Telecommunications Entry' },
  { id: 'delivery', number: 23, title: 'Delivery & Loading Bay Area' },
  { id: 'staging', number: 24, title: 'Equipment Staging & Unpacking Area' },
  { id: 'noc', number: 25, title: 'Network Operations Centre' },
  { id: 'soc', number: 26, title: 'Security Operations Centre' },
  { id: 'power-distribution', number: 27, title: 'Power Distribution Board Area(s)' },
  { id: 'ups-rectifier', number: 28, title: 'Uninterruptible Power Supply / Rectifier Area(s)' },
  { id: 'battery', number: 29, title: 'Battery Storage Area(s)' },
  { id: 'pre-action', number: 30, title: 'Pre-Action Fire Suppression Area' },
  { id: 'fire-pump', number: 31, title: 'Fire Pump House' },
  { id: 'fire-cylinder', number: 32, title: 'Fire Suppression Cylinder Area' },
  { id: 'distribution-boards-room', number: 33, title: 'Distribution Boards Room' },
];

export function createEmptySection(template: Omit<AuditSection, 'subsections'>): AuditSection {
  return {
    ...template,
    subsections: [
      { id: `${template.id}-obs`, title: 'Site Observations', type: 'observations', content: '', evidence: [] },
      { id: `${template.id}-risk`, title: 'Risk Assessment', type: 'risk-assessment', content: '', evidence: [] },
      { id: `${template.id}-short`, title: 'Short-Term Recommendations', type: 'short-term', content: '', evidence: [] },
      { id: `${template.id}-long`, title: 'Medium to Long-Term Recommendations', type: 'long-term', content: '', evidence: [] },
      { id: `${template.id}-summary`, title: 'Overall Summary', type: 'summary', content: '', evidence: [] },
    ],
  };
}

// Documents required for audit verification (from template section 4)
export const REQUIRED_DOCUMENTS = [
  { name: 'As-built Drawings', purpose: 'Architectural, Electrical, Mechanical' },
  { name: 'Grounding Plan', purpose: 'Per TIA-607-B, showing TMGB/TGB/TBB network' },
  { name: 'Lightning Protection Layout', purpose: 'With NFPA 780 certification' },
  { name: 'Load Monitoring Data', purpose: 'UPS, boards, CRACs, gensets' },
  { name: 'BMS/DCIM Points List', purpose: 'Live access during audit' },
  { name: 'Fire Detection/Suppression Plans', purpose: 'All rooms, zones, and agents' },
  { name: 'Evacuation Plan', purpose: 'Building and assembly point' },
  { name: 'CCTV Layout', purpose: 'Coverage and recording proof' },
  { name: 'Maintenance Records', purpose: 'UPS, gens, cooling, fire, batteries' },
];
