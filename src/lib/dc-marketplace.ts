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
// one or more. Keeping them separate lets single-product specialists appear
// (e.g. a company that only does batteries, or only ventilation).
export const SPECIALIST_CAPABILITIES = [
  'Fire protection systems',
  'Cooling systems',
  'Ventilation systems',
  'UPS systems',
  'Battery systems',
  'Power distribution & busbar',
  'Medium voltage switchgear',
  'Generator systems',
  'DCIM / BMS systems',
  'Cabling & fibre',
  'Civil engineering & construction',
  'Earthing & lightning protection',
  'Internal & external lighting',
  'IT racks & rack PDU',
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

