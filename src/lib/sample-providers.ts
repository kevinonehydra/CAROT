/**
 * SAMPLE (illustrative) provider data — client-side only.
 *
 * This data NEVER touches the database. It exists solely to power the
 * "Sample Data (Demo)" tab, which shows how the CARROTT capability network
 * looks once the platform has traction. No company listed here is a live,
 * verified CARROTT member — these are illustrative examples only.
 */

export interface SampleProvider {
  id: string;
  company_name: string;
  provider_type: 'turnkey' | 'specialist' | 'operator' | 'shipping';
  continent: string;
  country: string | null;
  years_experience: number;
  project_count: number;
  total_project_value: number;
  capabilities: string[];
  specialist_category: string | null;
  capability_tags: string[];
  verified: boolean;
  verification_badges: string[];
  is_leader: boolean;
  score: number;
  maturity_level: string | null;
  availability: string | null;
  avg_rating: number;
  review_count: number;
  description: string | null;
  evidence_types: string[];
  logo_url?: string | null;
}

export const SAMPLE_PROVIDERS: SampleProvider[] = [
  {
    id: 's-turnkey-1', company_name: 'Meridian Critical Build', provider_type: 'turnkey',
    continent: 'Africa', country: 'South Africa', years_experience: 22, project_count: 68,
    total_project_value: 640_000_000,
    capabilities: ['Full turnkey data center delivery', 'Design & engineering', 'Project management', 'Commissioning & handover'],
    specialist_category: null, capability_tags: ['Hyperscale', 'Edge', 'Colocation'],
    verified: true, verification_badges: ['Track record verified', 'Financials verified'], is_leader: true, score: 92,
    maturity_level: 'Established', availability: 'Accepting projects', avg_rating: 4.8, review_count: 14,
    description: 'End-to-end turnkey delivery of mission-critical facilities across Sub-Saharan Africa.',
    evidence_types: ['Completion certificates', 'Client references', 'Insurance certificates'],
  },
  {
    id: 's-turnkey-2', company_name: 'Northwind Data Constructors', provider_type: 'turnkey',
    continent: 'North America', country: 'United States', years_experience: 31, project_count: 210,
    total_project_value: 2_400_000_000,
    capabilities: ['Full turnkey data center delivery', 'Civil engineering & construction', 'Commissioning & handover'],
    specialist_category: null, capability_tags: ['Hyperscale', 'Enterprise'],
    verified: true, verification_badges: ['Track record verified', 'Financials verified', 'Safety verified'], is_leader: true, score: 95,
    maturity_level: 'Leader', availability: 'Limited capacity', avg_rating: 4.9, review_count: 22,
    description: 'Hyperscale and enterprise data center construction at continental scale.',
    evidence_types: ['Completion certificates', 'Audited financials', 'Safety records'],
  },
  {
    id: 's-turnkey-3', company_name: 'Nordkraft Facilities', provider_type: 'turnkey',
    continent: 'Europe', country: 'Sweden', years_experience: 18, project_count: 54,
    total_project_value: 520_000_000,
    capabilities: ['Full turnkey data center delivery', 'Sustainable design', 'Commissioning & handover'],
    specialist_category: null, capability_tags: ['Sustainable', 'Colocation', 'Free cooling'],
    verified: true, verification_badges: ['Track record verified'], is_leader: true, score: 88,
    maturity_level: 'Established', availability: 'Accepting projects', avg_rating: 4.7, review_count: 9,
    description: 'Low-PUE Nordic data center delivery with a sustainability-first approach.',
    evidence_types: ['Completion certificates', 'Client references'],
  },
  {
    id: 's-turnkey-4', company_name: 'Sinar Nusantara Build', provider_type: 'turnkey',
    continent: 'Asia', country: 'Indonesia', years_experience: 14, project_count: 37,
    total_project_value: 310_000_000,
    capabilities: ['Full turnkey data center delivery', 'Project management'],
    specialist_category: null, capability_tags: ['Emerging market', 'Edge'],
    verified: false, verification_badges: [], is_leader: false, score: 74,
    maturity_level: 'Growing', availability: 'Accepting projects', avg_rating: 4.4, review_count: 5,
    description: 'Regional turnkey builder scaling data center capacity across Southeast Asia.',
    evidence_types: ['Client references'],
  },
  {
    id: 's-op-1', company_name: 'Equator Data Campus', provider_type: 'operator',
    continent: 'Africa', country: 'Kenya', years_experience: 9, project_count: 6,
    total_project_value: 180_000_000,
    capabilities: ['Colocation', 'Interconnection', 'Managed services'],
    specialist_category: null, capability_tags: ['Carrier-neutral', 'Colocation'],
    verified: true, verification_badges: ['Uptime verified'], is_leader: true, score: 84,
    maturity_level: 'Established', availability: 'Space available', avg_rating: 4.6, review_count: 11,
    description: 'Carrier-neutral colocation operator with 48 MW operational across East Africa.',
    evidence_types: ['Uptime records', 'Client references'],
  },
  {
    id: 's-op-2', company_name: 'Atlas Interconnect', provider_type: 'operator',
    continent: 'Europe', country: 'Germany', years_experience: 20, project_count: 24,
    total_project_value: 900_000_000,
    capabilities: ['Colocation', 'Cloud on-ramp', 'Interconnection'],
    specialist_category: null, capability_tags: ['Hyperscale', 'Carrier-neutral'],
    verified: true, verification_badges: ['Uptime verified', 'Financials verified'], is_leader: true, score: 91,
    maturity_level: 'Leader', availability: 'Space available', avg_rating: 4.8, review_count: 17,
    description: 'Major European interconnection hub with 220 MW operational, 140 MW planned.',
    evidence_types: ['Uptime records', 'Audited financials'],
  },
  {
    id: 's-op-3', company_name: 'Pacific Edge Operators', provider_type: 'operator',
    continent: 'Oceania', country: 'Australia', years_experience: 12, project_count: 10,
    total_project_value: 320_000_000,
    capabilities: ['Colocation', 'Edge deployment', 'Managed services'],
    specialist_category: null, capability_tags: ['Edge', 'Colocation'],
    verified: false, verification_badges: [], is_leader: false, score: 72,
    maturity_level: 'Growing', availability: 'Space available', avg_rating: 4.3, review_count: 4,
    description: 'Edge-focused operator expanding metro capacity across Australia and NZ.',
    evidence_types: ['Client references'],
  },
  {
    id: 's-spec-cool-1', company_name: 'ThermaCore Systems', provider_type: 'specialist',
    continent: 'North America', country: 'United States', years_experience: 28, project_count: 340,
    total_project_value: 1_100_000_000,
    capabilities: ['Cooling systems', 'Liquid cooling', 'DCIM / BMS systems'],
    specialist_category: 'Cooling systems', capability_tags: ['Liquid cooling', 'High density'],
    verified: true, verification_badges: ['Product certified', 'Track record verified'], is_leader: true, score: 90,
    maturity_level: 'Leader', availability: 'Accepting projects', avg_rating: 4.9, review_count: 19,
    description: 'Precision cooling and direct-to-chip liquid cooling for high-density halls.',
    evidence_types: ['Product certifications', 'Client references'],
  },
  {
    id: 's-spec-power-1', company_name: 'VoltGuard Power', provider_type: 'specialist',
    continent: 'Europe', country: 'United Kingdom', years_experience: 33, project_count: 420,
    total_project_value: 1_600_000_000,
    capabilities: ['UPS systems', 'Battery systems', 'Switchgear', 'Generators'],
    specialist_category: 'UPS systems', capability_tags: ['Critical power', 'Redundancy'],
    verified: true, verification_badges: ['Product certified', 'Financials verified'], is_leader: true, score: 93,
    maturity_level: 'Leader', availability: 'Limited capacity', avg_rating: 4.8, review_count: 25,
    description: 'Critical power infrastructure — UPS, switchgear and standby generation.',
    evidence_types: ['Product certifications', 'Audited financials'],
  },
  {
    id: 's-spec-fire-1', company_name: 'Sentinel Fire & Safety', provider_type: 'specialist',
    continent: 'Africa', country: 'South Africa', years_experience: 16, project_count: 130,
    total_project_value: 210_000_000,
    capabilities: ['Fire detection & suppression', 'VESDA systems', 'Safety compliance'],
    specialist_category: 'Fire detection & suppression', capability_tags: ['Life safety', 'Compliance'],
    verified: true, verification_badges: ['Product certified'], is_leader: true, score: 82,
    maturity_level: 'Established', availability: 'Accepting projects', avg_rating: 4.6, review_count: 8,
    description: 'Clean-agent fire suppression and early-warning detection specialists.',
    evidence_types: ['Product certifications', 'Compliance certificates'],
  },
  {
    id: 's-spec-dcim-1', company_name: 'GridSense DCIM', provider_type: 'specialist',
    continent: 'Asia', country: 'Singapore', years_experience: 11, project_count: 95,
    total_project_value: 150_000_000,
    capabilities: ['DCIM / BMS systems', 'Monitoring & analytics', 'Automation'],
    specialist_category: 'DCIM / BMS systems', capability_tags: ['Monitoring', 'Automation'],
    verified: false, verification_badges: [], is_leader: false, score: 70,
    maturity_level: 'Growing', availability: 'Accepting projects', avg_rating: 4.5, review_count: 6,
    description: 'DCIM and building management platforms for real-time facility intelligence.',
    evidence_types: ['Client references'],
  },
  {
    id: 's-spec-civil-1', company_name: 'BedrockWorks Civil', provider_type: 'specialist',
    continent: 'South America', country: 'Brazil', years_experience: 24, project_count: 160,
    total_project_value: 380_000_000,
    capabilities: ['Civil engineering & construction', 'Structural works', 'Site preparation'],
    specialist_category: 'Civil engineering & construction', capability_tags: ['Structural', 'Seismic'],
    verified: true, verification_badges: ['Safety verified'], is_leader: true, score: 80,
    maturity_level: 'Established', availability: 'Accepting projects', avg_rating: 4.4, review_count: 7,
    description: 'Data center civil and structural works across Latin America.',
    evidence_types: ['Safety records', 'Client references'],
  },
  {
    id: 's-spec-fibre-1', company_name: 'FibreLink Networks', provider_type: 'specialist',
    continent: 'Asia', country: 'India', years_experience: 15, project_count: 200,
    total_project_value: 260_000_000,
    capabilities: ['Structured cabling', 'Fibre infrastructure', 'Interconnection'],
    specialist_category: 'Cabling & fibre', capability_tags: ['Structured cabling', 'Fibre'],
    verified: true, verification_badges: ['Product certified'], is_leader: true, score: 83,
    maturity_level: 'Established', availability: 'Accepting projects', avg_rating: 4.7, review_count: 12,
    description: 'Structured cabling and fibre backbone specialists for hyperscale campuses.',
    evidence_types: ['Product certifications', 'Client references'],
  },
  {
    id: 's-spec-cool-2', company_name: 'AridCool MENA', provider_type: 'specialist',
    continent: 'Middle East', country: 'United Arab Emirates', years_experience: 13, project_count: 88,
    total_project_value: 240_000_000,
    capabilities: ['Cooling systems', 'Adiabatic cooling', 'Water treatment'],
    specialist_category: 'Cooling systems', capability_tags: ['Hot climate', 'Water efficiency'],
    verified: false, verification_badges: [], is_leader: false, score: 68,
    maturity_level: 'Growing', availability: 'Accepting projects', avg_rating: 4.2, review_count: 3,
    description: 'Cooling solutions engineered for extreme-heat Middle East climates.',
    evidence_types: ['Client references'],
  },
  {
    id: 's-ship-1', company_name: 'MeridianFreight Logistics', provider_type: 'shipping',
    continent: 'Africa', country: 'South Africa', years_experience: 19, project_count: 0,
    total_project_value: 0,
    capabilities: ['Sea freight', 'Road freight', 'Customs clearance'],
    specialist_category: null, capability_tags: ['Sea freight', 'Road freight'],
    verified: true, verification_badges: ['Track record verified'], is_leader: true, score: 78,
    maturity_level: 'Established', availability: 'Accepting shipments', avg_rating: 4.6, review_count: 10,
    description: 'Heavy-equipment logistics for data center builds — sea and road freight.',
    evidence_types: ['Client references'],
  },
  {
    id: 's-ship-2', company_name: 'SkyBridge Air Cargo', provider_type: 'shipping',
    continent: 'Europe', country: 'Netherlands', years_experience: 26, project_count: 0,
    total_project_value: 0,
    capabilities: ['Air freight', 'Sea freight', 'Time-critical delivery'],
    specialist_category: null, capability_tags: ['Air freight', 'Time critical'],
    verified: true, verification_badges: ['Track record verified'], is_leader: true, score: 80,
    maturity_level: 'Leader', availability: 'Accepting shipments', avg_rating: 4.8, review_count: 13,
    description: 'Time-critical air and multimodal freight for mission-critical components.',
    evidence_types: ['Client references'],
  },
];
