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

// Specialist disciplines — atomic, NOT grouped. A provider can register under
// one or more. Every component needed to build and fit out a data center is
// listed individually (from heavy infrastructure down to finishes like tiles
// and windows) so even a single-trade business can register exactly what it does.
export const SPECIALIST_CAPABILITIES = [
  // Civil, structural & building shell
  'Site clearing & earthworks',
  'Foundations & piling',
  'Concrete works',
  'Structural steel',
  'Bricklaying & blockwork',
  'Roofing & waterproofing',
  'Facade & cladding',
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
  'Scaffolding & access',
  'Demolition',
  'Landscaping & external works',
  'Fencing & perimeter walls',
  'Paving & road works',
  // Power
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
  // Cooling & mechanical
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
  // Fire & safety
  'Fire detection systems',
  'Fire suppression (gas)',
  'Sprinkler systems',
  'Fire stopping & sealing',
  'Smoke management',
  'Emergency & exit lighting',
  // Security & monitoring
  'CCTV & surveillance',
  'Access control systems',
  'Intruder detection',
  'DCIM / BMS systems',
  'Environmental monitoring',
  // IT space & fit-out
  'IT racks & enclosures',
  'Rack PDU',
  'Structured cabling',
  'Network infrastructure',
  'Containment & cable trays',
  'Signage & wayfinding',
  'Furniture & NOC fit-out',
  // Lighting & electrical finishes
  'Internal & external lighting',
  'Lighting control systems',
  'Small power & sockets',
  // Plumbing & water
  'Plumbing & drainage',
  'Water treatment',
  // Commissioning & specialist services
  'Testing & commissioning',
  'Cleaning & decontamination',
] as const;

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

