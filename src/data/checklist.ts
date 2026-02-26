import { ChecklistItem } from '@/types/audit';

export const UPTIME_TIA_CHECKLIST: Omit<ChecklistItem, 'status' | 'notes' | 'evidence'>[] = [
  // Power Infrastructure
  {
    id: 'pwr-001',
    category: 'Power Infrastructure',
    standard: 'both',
    title: 'Redundant Power Feeds',
    description: 'Verify multiple utility power feeds from independent substations or separate utility providers.',
    tier: 'Tier III+',
  },
  {
    id: 'pwr-002',
    category: 'Power Infrastructure',
    standard: 'uptime',
    title: 'UPS System Configuration',
    description: 'Verify N+1 or 2N UPS redundancy. Check battery health, runtime capacity, and maintenance logs.',
    tier: 'Tier II+',
  },
  {
    id: 'pwr-003',
    category: 'Power Infrastructure',
    standard: 'both',
    title: 'Generator Systems',
    description: 'Verify backup generators with adequate fuel supply (72+ hours). Check auto-transfer switch (ATS) functionality.',
    tier: 'Tier I+',
  },
  {
    id: 'pwr-004',
    category: 'Power Infrastructure',
    standard: 'tia-942',
    title: 'Power Distribution Units (PDUs)',
    description: 'Verify dual-fed PDUs with automatic failover. Check load balancing and monitoring capabilities.',
    tier: 'Tier III+',
  },
  {
    id: 'pwr-005',
    category: 'Power Infrastructure',
    standard: 'both',
    title: 'Electrical Switchgear',
    description: 'Inspect main distribution boards, bypass switches, and maintenance isolation capabilities.',
  },

  // Cooling Systems
  {
    id: 'cool-001',
    category: 'Cooling Systems',
    standard: 'both',
    title: 'CRAC/CRAH Units',
    description: 'Verify N+1 redundancy of cooling units. Check temperature and humidity set points and monitoring.',
    tier: 'Tier II+',
  },
  {
    id: 'cool-002',
    category: 'Cooling Systems',
    standard: 'uptime',
    title: 'Hot/Cold Aisle Containment',
    description: 'Verify proper airflow management with hot/cold aisle containment or blanking panels.',
  },
  {
    id: 'cool-003',
    category: 'Cooling Systems',
    standard: 'tia-942',
    title: 'Chilled Water System',
    description: 'Inspect chiller plant, piping, and redundancy. Verify N+1 chiller configuration.',
    tier: 'Tier III+',
  },
  {
    id: 'cool-004',
    category: 'Cooling Systems',
    standard: 'both',
    title: 'Environmental Monitoring',
    description: 'Verify temperature and humidity sensors throughout the facility with alerting capabilities.',
  },

  // Physical Security
  {
    id: 'sec-001',
    category: 'Physical Security',
    standard: 'both',
    title: 'Access Control Systems',
    description: 'Verify multi-factor authentication (badge + biometric). Check visitor management procedures.',
  },
  {
    id: 'sec-002',
    category: 'Physical Security',
    standard: 'tia-942',
    title: 'Video Surveillance (CCTV)',
    description: 'Verify 90-day recording retention. Check camera coverage of all critical areas including entry/exit points.',
  },
  {
    id: 'sec-003',
    category: 'Physical Security',
    standard: 'both',
    title: 'Perimeter Security',
    description: 'Inspect fencing, bollards, vehicle barriers, and lighting around the facility perimeter.',
  },
  {
    id: 'sec-004',
    category: 'Physical Security',
    standard: 'uptime',
    title: 'Mantrap / Security Vestibule',
    description: 'Verify mantrap entry systems at critical access points with anti-tailgating measures.',
    tier: 'Tier III+',
  },

  // Fire Protection
  {
    id: 'fire-001',
    category: 'Fire Protection',
    standard: 'both',
    title: 'Fire Detection System',
    description: 'Verify VESDA (Very Early Smoke Detection) or equivalent pre-action detection system.',
  },
  {
    id: 'fire-002',
    category: 'Fire Protection',
    standard: 'tia-942',
    title: 'Fire Suppression System',
    description: 'Verify clean agent (FM-200, Novec 1230) or pre-action sprinkler systems. Check inspection dates.',
  },
  {
    id: 'fire-003',
    category: 'Fire Protection',
    standard: 'both',
    title: 'Fire Barriers & Compartmentalization',
    description: 'Verify fire-rated walls, doors, and penetration seals between zones.',
  },

  // Network & Cabling
  {
    id: 'net-001',
    category: 'Network & Cabling',
    standard: 'tia-942',
    title: 'Structured Cabling System',
    description: 'Verify cabling meets TIA-568 standards. Check labeling, documentation, and pathway fill ratios.',
  },
  {
    id: 'net-002',
    category: 'Network & Cabling',
    standard: 'both',
    title: 'Cable Pathway Redundancy',
    description: 'Verify diverse cable entry points and pathways to prevent single point of failure.',
    tier: 'Tier III+',
  },
  {
    id: 'net-003',
    category: 'Network & Cabling',
    standard: 'tia-942',
    title: 'Meet-Me Room / Demarcation',
    description: 'Inspect carrier entrance facilities, meet-me rooms, and demarcation points.',
  },

  // Operations & Documentation
  {
    id: 'ops-001',
    category: 'Operations & Documentation',
    standard: 'uptime',
    title: 'Maintenance Procedures',
    description: 'Review documented MOPs (Method of Procedures) for all critical infrastructure maintenance.',
  },
  {
    id: 'ops-002',
    category: 'Operations & Documentation',
    standard: 'both',
    title: 'Capacity Planning',
    description: 'Verify power and cooling capacity documentation. Check current utilization vs. design capacity.',
  },
  {
    id: 'ops-003',
    category: 'Operations & Documentation',
    standard: 'uptime',
    title: 'Staff Training & Certifications',
    description: 'Verify operations staff training records, certifications, and 24/7 staffing requirements.',
    tier: 'Tier III+',
  },

  // Building & Site
  {
    id: 'site-001',
    category: 'Building & Site',
    standard: 'both',
    title: 'Raised Floor / Slab Construction',
    description: 'Inspect raised floor condition (if applicable), loading capacity, and grounding.',
  },
  {
    id: 'site-002',
    category: 'Building & Site',
    standard: 'tia-942',
    title: 'Water Protection',
    description: 'Verify water detection sensors, roof drainage, and flood mitigation measures.',
  },
  {
    id: 'site-003',
    category: 'Building & Site',
    standard: 'both',
    title: 'Loading Dock & Staging Area',
    description: 'Inspect equipment delivery path, staging areas, and freight elevator capacity.',
  },
];
