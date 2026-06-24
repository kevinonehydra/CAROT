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

// Specialist disciplines (non-turnkey providers register under one or more).
export const SPECIALIST_CAPABILITIES = [
  'Fire protection systems',
  'DCIM / BMS systems',
  'Power cables / Fibre / Network cabling',
  'Civil engineering & construction',
  'Busbar systems',
  'Distribution board systems',
  'Generator systems',
  'UPS & battery systems',
  'Medium voltage switchgear',
  'Cooling & ventilation systems',
  'Earthing & lightning protection',
  'Internal & external lighting',
  'IT racks & rack power distribution',
] as const;

// Turnkey builders deliver the full data center.
export const TURNKEY_CAPABILITIES = [
  'Full turnkey data center delivery',
  'Design & engineering',
  'Project management',
  'Commissioning & handover',
] as const;
