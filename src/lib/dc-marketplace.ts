// Shared marketplace constants: continents, specialist capabilities.

export const CONTINENTS = [
  'Africa',
  'Europe',
  'Asia',
  'North America',
  'South America',
  'Oceania',
] as const;

export type Continent = (typeof CONTINENTS)[number];

// Approx lat/lng anchor per continent for the 3D globe.
export const CONTINENT_COORDS: Record<Continent, { lat: number; lng: number }> = {
  Africa: { lat: 2, lng: 21 },
  Europe: { lat: 52, lng: 14 },
  Asia: { lat: 40, lng: 95 },
  'North America': { lat: 45, lng: -100 },
  'South America': { lat: -15, lng: -60 },
  Oceania: { lat: -25, lng: 135 },
};

// Specialist disciplines grouped by MEP family (Mechanical, Electrical,
// Plumbing) plus the building/civil and specialist-services families. Every
// component is still atomic and individually selectable so even a single-trade
// business can register exactly what it does — the families only organise them.
export const SPECIALIST_GROUPS = [
  {
    family: 'Civil & Structural',
    items: [
      'Site clearing & earthworks',
      'Foundations & piling',
      'Concrete works',
      'Structural steel',
      'Bricklaying & blockwork',
      'Roofing & waterproofing',
      'Facade & cladding',
      'Demolition',
      'Scaffolding & access',
      'Landscaping & external works',
      'Fencing & perimeter walls',
      'Paving & road works',
    ],
  },
  {
    family: 'Architectural & Fit-out',
    items: [
      'Windows & glazing',
      'Doors & door hardware',
      'Steel security doors',
      'Internal partitions & drywall',
      'Suspended ceilings',
      'Raised access flooring',
      'Floor tiling',
      'Wall tiling',
      'Screeding & flooring finishes',
      'Epoxy & resin floor coating',
      'Painting & decorating',
      'Plastering',
      'Joinery & carpentry',
      'Insulation works',
      'Signage & wayfinding',
      'Furniture & NOC fit-out',
    ],
  },
  {
    family: 'Mechanical (Cooling & HVAC)',
    items: [
      'Cooling systems',
      'Chillers',
      'CRAC / CRAH units',
      'Cooling towers',
      'Ventilation systems',
      'Air handling units (AHU)',
      'Ductwork',
      'Containment (hot/cold aisle)',
      'Piping & pumps',
      'Humidity control',
      'Leak detection systems',
    ],
  },
  {
    family: 'Electrical',
    items: [
      'Medium voltage switchgear',
      'Low voltage switchgear',
      'Transformers',
      'Generator systems',
      'Fuel storage & management',
      'UPS systems',
      'Battery systems',
      'Power distribution & busbar',
      'Power distribution units (PDU)',
      'Automatic transfer switches (ATS)',
      'Cable management & containment',
      'Cabling & fibre',
      'Earthing & lightning protection',
      'Surge protection',
      'Solar & renewable power',
      'Internal & external lighting',
      'Lighting control systems',
      'Small power & sockets',
    ],
  },
  {
    family: 'Plumbing & Water',
    items: [
      'Plumbing & drainage',
      'Water treatment',
    ],
  },
  {
    family: 'Fire & Safety',
    items: [
      'Fire detection systems',
      'Fire suppression (gas)',
      'Sprinkler systems',
      'Fire stopping & sealing',
      'Smoke management',
      'Emergency & exit lighting',
    ],
  },
  {
    family: 'Security & Monitoring',
    items: [
      'CCTV & surveillance',
      'Access control systems',
      'Intruder detection',
      'DCIM / BMS systems',
      'Environmental monitoring',
    ],
  },
  {
    family: 'IT Space & Network',
    items: [
      'IT racks & enclosures',
      'Rack PDU',
      'Structured cabling',
      'Network infrastructure',
      'Containment & cable trays',
    ],
  },
  {
    family: 'Specialist Services',
    items: [
      'Testing & commissioning',
      'Cleaning & decontamination',
    ],
  },
] as const;

// Flat list derived from the groups — keeps existing consumers working.
export const SPECIALIST_CAPABILITIES = SPECIALIST_GROUPS.flatMap((g) => g.items);

export type SpecialistCapability = (typeof SPECIALIST_CAPABILITIES)[number];

// Turnkey builders deliver the full data center.
export const TURNKEY_CAPABILITIES = [
  'Full turnkey data center delivery',
  'Design & engineering',
  'Project management',
  'Commissioning & handover',
] as const;

// Operators own/run data centers and commission builders via tender/RFP.
export const OPERATOR_CAPABILITIES = [
  'Colocation services',
  'Hyperscale capacity',
  'Edge data centers',
  'Cloud & managed services',
] as const;

// Provider classes.
export const PROVIDER_TYPES = [
  { value: 'turnkey', label: 'Turnkey data center builder' },
  { value: 'specialist', label: 'Specialist provider' },
  { value: 'operator', label: 'Data center operator' },
] as const;

export type ProviderType = (typeof PROVIDER_TYPES)[number]['value'];

// Specialist disciplines double as the filterable categories (no grouping).
export const SPECIALIST_CATEGORIES = SPECIALIST_CAPABILITIES;

export type SpecialistCategory = SpecialistCapability;

// The three MEP families. An expansion spec that touches all three counts as a
// "full MEP" upgrade and is surfaced to turnkey builders (first privilege).
// Anything narrower is a niche upgrade visible only to matching specialists.
export const MEP_FAMILIES = [
  'Mechanical (Cooling & HVAC)',
  'Electrical',
  'Plumbing & Water',
] as const;

// Returns true when the chosen scope items cover all three MEP families.
export function isFullMepScope(scopeItems: string[]): boolean {
  const selected = new Set(scopeItems);
  return MEP_FAMILIES.every((fam) => {
    const group = SPECIALIST_GROUPS.find((g) => g.family === fam);
    return group ? group.items.some((it) => selected.has(it)) : false;
  });
}

