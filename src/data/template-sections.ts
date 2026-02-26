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
  { id: 'site-selection', number: 5, title: 'Site Selection' },
  { id: 'perimeter', number: 6, title: 'Perimeter Section' },
  { id: 'overall-site', number: 7, title: 'Overall Site Section' },
  { id: 'mv-area', number: 8, title: 'MV Area' },
  { id: 'transformer', number: 9, title: 'Transformer Area' },
  { id: 'avr', number: 10, title: 'AVR Area' },
  { id: 'generator', number: 11, title: 'Generator Area' },
  { id: 'fuel', number: 12, title: 'Fuel Area' },
  { id: 'mep-water', number: 13, title: 'MEP Water Storage' },
  { id: 'fire-water', number: 14, title: 'Fire Water Storage' },
  { id: 'water-treatment', number: 15, title: 'Water Treatment' },
  { id: 'outdoor-cooling', number: 16, title: 'Outdoor Cooling Area' },
  { id: 'condenser-dx', number: 17, title: 'Condenser Area DX' },
  { id: 'main-reception', number: 18, title: 'Main Reception' },
  { id: 'passage-ways', number: 19, title: 'Passage Way(s)' },
  { id: 'data-halls', number: 20, title: 'Data Hall(s)' },
  { id: 'data-hall-mechanical', number: 21, title: 'Data Hall Mechanical Area' },
  { id: 'mmr', number: 22, title: 'MMR Area' },
  { id: 'delivery', number: 23, title: 'Delivery Area' },
  { id: 'staging', number: 24, title: 'Staging Area' },
  { id: 'noc', number: 25, title: 'NOC Area' },
  { id: 'soc', number: 26, title: 'SOC Area' },
  { id: 'power-distribution', number: 27, title: 'Power Distribution Area(s)' },
  { id: 'ups-rectifier', number: 28, title: 'UPS / Rectifier Area(s)' },
  { id: 'battery', number: 29, title: 'Battery Area(s)' },
  { id: 'pre-action', number: 30, title: 'Pre-action Area' },
  { id: 'fire-pump', number: 31, title: 'Fire Pump House' },
  { id: 'fire-cylinder', number: 32, title: 'Fire Cylinder Area' },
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
