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
  { value: 'specialist', label: 'Specialist supplier' },
  { value: 'operator', label: 'Data center operator' },
  { value: 'shipping', label: 'Shipping / logistics agent' },
] as const;

export type ProviderType = (typeof PROVIDER_TYPES)[number]['value'];

// Freight modes a shipping / logistics agent handles.
export const FREIGHT_TYPES = [
  'Road freight',
  'Air freight',
  'Sea freight',
  'Rail freight',
] as const;
export type FreightType = (typeof FREIGHT_TYPES)[number];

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

// ---------------------------------------------------------------------------
// PART 1 — CAPABILITY PASSPORT TAXONOMY
// ---------------------------------------------------------------------------
export const CAPABILITY_TAGS = [
  'Turnkey builder',
  'Electrical contractor',
  'MV/LV specialist',
  'UPS specialist',
  'Generator specialist',
  'Cooling specialist',
  'Fire suppression',
  'Fire detection',
  'BMS / DCIM',
  'Security & access control',
  'Civil works',
  'White space fit-out',
  'Structured cabling',
  'Containment',
  'Design consultant',
  'Commissioning agent',
  'Certification consultant',
  'Operations specialist',
  'Maintenance provider',
] as const;

export const DC_EXPERIENCE = [
  'Edge',
  'Enterprise',
  'Hyperscale',
  'Colocation',
  'Modular',
  'Containerized',
  'AI / HPC-ready',
  'Telecom',
  'Banking',
  'Government',
  'Healthcare',
  'Industrial',
] as const;

export const SECTORS_SERVED = [
  'Cloud & hyperscale',
  'Telecommunications',
  'Banking & finance',
  'Government & sovereign',
  'Healthcare',
  'Education & research',
  'Manufacturing & industrial',
  'Retail & e-commerce',
  'Energy & utilities',
] as const;

export const STANDARDS_FAMILIARITY = [
  'TIA-942',
  'Uptime Tier',
  'ISO 27001',
  'ISO 22301',
  'ISO 50001',
  'ASHRAE TC 9.9',
  'EN / IEC electrical standards',
  'Local authority compliance',
] as const;

export const CAPACITY_BANDS = [
  'Below 100 kW',
  '100 kW – 1 MW',
  '1 MW – 5 MW',
  '5 MW – 20 MW',
  '20 MW+',
] as const;

export const DELIVERY_MODES = [
  'Design only',
  'Install only',
  'Design & build',
  'Operations & maintenance',
] as const;

export const EVIDENCE_TYPES = [
  'Project photos',
  'Completion letters',
  'References',
  'Safety records',
  'Commissioning records',
  'OEM letters',
  'Certifications',
  'Case studies',
] as const;

// Part 5 — Inclusive economy: provider maturity levels.
export const MATURITY_LEVELS = [
  'Emerging Specialist',
  'Verified Local Contractor',
  'Regional Specialist',
  'Enterprise Provider',
  'Turnkey Delivery Partner',
  'Global Strategic Partner',
] as const;

export const REACH_LEVELS = [
  { value: 'local', label: 'Local' },
  { value: 'regional', label: 'Regional' },
  { value: 'global', label: 'Global' },
  { value: 'emerging', label: 'Emerging' },
] as const;

export const AVAILABILITY_OPTIONS = [
  'Available now',
  'Available within 1 month',
  'Available within 3 months',
  'Fully booked',
  'By enquiry',
] as const;

export const COMPANY_SIZES = ['1–10', '11–50', '51–200', '201–1000', '1000+'] as const;

export const OWNERSHIP_TYPES = [
  'Private',
  'Public / listed',
  'State-owned',
  'Joint venture',
  'Family-owned',
  'Cooperative',
] as const;

// Inclusive ownership / participation attributes (Part 5).
export const OWNERSHIP_ATTRIBUTES = [
  'SME supplier',
  'Local supplier',
  'Emerging company',
  'Women-owned',
  'Youth-owned',
  'Black-owned',
  'Joint-venture ready',
  'Subcontractor ready',
  'Mentorship ready',
] as const;

// Part 6 — Evidence-based verification badges.
export const VERIFICATION_BADGES = [
  'Identity Verified',
  'Business Registration Verified',
  'Project Evidence Verified',
  'Reference Checked',
  'OEM Partner Verified',
  'Insurance Verified',
  'Safety File Verified',
  'Data Center Experience Verified',
  'TIA-942 Familiarity Verified',
  'Uptime Project Experience Verified',
  'Commissioning Evidence Verified',
] as const;

export type CapabilityTag = (typeof CAPABILITY_TAGS)[number];
export type MaturityLevel = (typeof MATURITY_LEVELS)[number];
export type VerificationBadge = (typeof VERIFICATION_BADGES)[number];

// ---------------------------------------------------------------------------
// PART 17 — PROVIDER CAPABILITY SCORE (evidence-based, not star ratings)
// ---------------------------------------------------------------------------
export interface ProviderScoreInput {
  years_experience?: number;
  project_count?: number;
  dc_experience?: string[];
  standards_familiarity?: string[];
  regions_served?: string[];
  capacity_bands?: string[];
  evidence_types?: string[];
  verification_badges?: string[];
  description?: string | null;
}

export interface ProviderScoreBreakdown {
  verifiedExperience: number;
  standards: number;
  regional: number;
  documentation: number;
  safetyCompliance: number;
  responseQuality: number;
  total: number;
}

export function computeProviderScore(p: ProviderScoreInput): ProviderScoreBreakdown {
  const verifiedExperience = Math.min(
    Math.round((p.years_experience ?? 0) * 0.7) +
      Math.min(p.project_count ?? 0, 10) +
      ((p.verification_badges ?? []).includes('Data Center Experience Verified') ? 8 : 0),
    30,
  );
  const standards = Math.min((p.standards_familiarity ?? []).length * 3, 20);
  const regional = Math.min((p.regions_served ?? []).length * 4, 15);
  const documentation = Math.min(
    (p.evidence_types ?? []).length * 2 + ((p.description ?? '').length > 120 ? 3 : 0),
    15,
  );
  const safetyCompliance = Math.min(
    ((p.verification_badges ?? []).includes('Safety File Verified') ? 6 : 0) +
      ((p.verification_badges ?? []).includes('Insurance Verified') ? 4 : 0),
    10,
  );
  const responseQuality = Math.min((p.verification_badges ?? []).length, 10);
  const total =
    verifiedExperience + standards + regional + documentation + safetyCompliance + responseQuality;
  return { verifiedExperience, standards, regional, documentation, safetyCompliance, responseQuality, total };
}

// ---------------------------------------------------------------------------
// Trust tier engine. The raw numeric score stays internal (sorting/tiebreaks
// only). What buyers see is a tier band derived from verifiable standing.
// ---------------------------------------------------------------------------
export type TrustTier = 'Leader' | 'Established' | 'Verified' | 'Unverified';

export interface TierInput {
  score?: number | null;
  verified?: boolean | null;
  is_leader?: boolean | null;
  verification_badges?: string[] | null;
  review_count?: number | null;
}

export function computeTier(p: TierInput): TrustTier {
  const score = p.score ?? 0;
  const badges = (p.verification_badges ?? []).length;
  const verified = !!p.verified || badges > 0;
  if (p.is_leader) return 'Leader';
  if (verified && score >= 70) return 'Leader';
  if (verified && score >= 40) return 'Established';
  if (verified) return 'Verified';
  return 'Unverified';
}

export const TIER_META: Record<TrustTier, { label: string; tone: string; blurb: string }> = {
  Leader: { label: 'Leader', tone: 'border-amber-500/40 text-amber-400', blurb: 'Top-band verified standing' },
  Established: { label: 'Established', tone: 'border-primary/40 text-primary', blurb: 'Verified with a deep track record' },
  Verified: { label: 'Verified', tone: 'border-emerald-500/40 text-emerald-400', blurb: 'Evidence-backed verification' },
  Unverified: { label: 'Unverified', tone: 'border-border text-muted-foreground', blurb: 'No verification on file yet' },
};





// ---------------------------------------------------------------------------
// PART 3 — CARROTT MATCH (matchmaking engine)
// ---------------------------------------------------------------------------
// Maps a kW IT load to the capacity band a provider must be able to handle.
export function loadToCapacityBand(totalKw: number): string | null {
  if (!totalKw || totalKw <= 0) return null;
  if (totalKw < 100) return 'Below 100 kW';
  if (totalKw < 1000) return '100 kW – 1 MW';
  if (totalKw < 5000) return '1 MW – 5 MW';
  if (totalKw < 20000) return '5 MW – 20 MW';
  return '20 MW+';
}

export interface MatchContext {
  continent?: string | null;
  totalKw?: number | null;
  needsLiquidCooling?: boolean;
  buildType?: 'new' | 'retrofit' | null;
  tenantType?: string | null; // hyperscaler | enterprise | colocation | edge | sovereign
  preferInclusive?: boolean;
}

export interface MatchProviderInput extends ProviderScoreInput {
  provider_type?: string;
  continent?: string | null;
  capability_tags?: string[] | null;
  capacity_bands?: string[] | null;
  ownership_attributes?: string[] | null;
  availability?: string | null;
}

export interface MatchResult {
  score: number; // 0–100 fit
  reasons: string[];
  gaps: string[];
}

// Maps tenant types to the DC experience we'd hope a partner has.
const TENANT_EXPERIENCE: Record<string, string[]> = {
  hyperscaler: ['Hyperscale', 'AI / HPC-ready'],
  enterprise: ['Enterprise'],
  colocation: ['Colocation'],
  edge: ['Edge', 'Modular', 'Containerized'],
  sovereign: ['Government'],
};

export function computeMatch(ctx: MatchContext, p: MatchProviderInput): MatchResult {
  const reasons: string[] = [];
  const gaps: string[] = [];
  let score = 0;

  // Region fit (20)
  if (ctx.continent) {
    const inRegion = p.continent === ctx.continent ||
      (p.regions_served ?? []).some((r) => r.toLowerCase().includes((ctx.continent ?? '').toLowerCase()));
    if (inRegion) { score += 20; reasons.push(`Operates in ${ctx.continent}`); }
    else gaps.push(`No stated presence in ${ctx.continent}`);
  } else { score += 10; }

  // Capacity fit (25)
  const band = loadToCapacityBand(ctx.totalKw ?? 0);
  if (band) {
    if ((p.capacity_bands ?? []).includes(band)) { score += 25; reasons.push(`Handles ${band} projects`); }
    else gaps.push(`Hasn't confirmed ${band} capacity`);
  } else { score += 12; }

  // Tenant / DC experience fit (20)
  const wanted = ctx.tenantType ? TENANT_EXPERIENCE[ctx.tenantType] ?? [] : [];
  if (wanted.length) {
    const hit = wanted.filter((w) => (p.dc_experience ?? []).includes(w));
    if (hit.length) { score += 20; reasons.push(`Experience with ${hit.join(', ')}`); }
    else gaps.push(`No ${wanted.join('/')} experience listed`);
  } else { score += 10; }

  // Cooling / liquid-readiness (10)
  if (ctx.needsLiquidCooling) {
    const liquidReady = (p.capability_tags ?? []).some((t) => /cool/i.test(t)) ||
      (p.dc_experience ?? []).includes('AI / HPC-ready');
    if (liquidReady) { score += 10; reasons.push('Liquid / high-density cooling capable'); }
    else gaps.push('Liquid-cooling capability not shown');
  } else { score += 5; }

  // Evidence / capability score (15)
  const cap = computeProviderScore(p).total;
  score += Math.round((cap / 100) * 15);
  if (cap >= 60) reasons.push('Strong evidence-backed capability profile');

  // Inclusive economy preference (10)
  if (ctx.preferInclusive) {
    if ((p.ownership_attributes ?? []).length) { score += 10; reasons.push('Inclusive-economy supplier'); }
    else gaps.push('Not flagged as inclusive-economy supplier');
  } else { score += 5; }

  // Availability nudge
  if (p.availability && /available/i.test(p.availability)) reasons.push(p.availability);

  return { score: Math.min(Math.round(score), 100), reasons, gaps };
}

// ---------------------------------------------------------------------------
// PART 4 — BUILD TEAM ASSEMBLY
// ---------------------------------------------------------------------------
// A complete data center needs a lead delivery partner plus a set of core
// trade roles covered. We define those roles by the capability keywords that
// satisfy them, then pick the best-matched provider for each.
export interface BuildRole {
  key: string;
  label: string;
  // Lower-cased keywords; a provider fills the role if any of its capabilities
  // (or capability tags) contains one of these.
  keywords: string[];
}

export const BUILD_ROLES: BuildRole[] = [
  { key: 'lead', label: 'Lead delivery / turnkey partner', keywords: ['turnkey', 'design & build', 'project management', 'commissioning & handover'] },
  { key: 'civil', label: 'Civil & structural', keywords: ['earthwork', 'foundation', 'concrete', 'structural steel', 'civil'] },
  { key: 'cooling', label: 'Mechanical — cooling & HVAC', keywords: ['cool', 'chiller', 'crac', 'crah', 'ventilation', 'ahu', 'hvac'] },
  { key: 'power', label: 'Electrical — power & distribution', keywords: ['switchgear', 'transformer', 'power distribution', 'busbar', 'pdu', 'ats', 'electrical'] },
  { key: 'backup', label: 'UPS, battery & generator', keywords: ['ups', 'battery', 'generator', 'fuel'] },
  { key: 'fire', label: 'Fire detection & suppression', keywords: ['fire', 'suppression', 'sprinkler', 'smoke'] },
  { key: 'security', label: 'Security & monitoring', keywords: ['cctv', 'access control', 'intruder', 'dcim', 'bms', 'monitoring', 'security'] },
  { key: 'cabling', label: 'Cabling, fibre & IT space', keywords: ['cabling', 'fibre', 'structured cabling', 'network', 'rack', 'containment'] },
  { key: 'commissioning', label: 'Testing & commissioning', keywords: ['testing', 'commissioning'] },
];

export interface TeamProviderInput extends MatchProviderInput {
  id: string;
  company_name: string;
  capabilities?: string[] | null;
  country?: string | null;
  email?: string | null;
  website?: string | null;
  logo_url?: string | null;
}

export interface RoleAssignment {
  role: BuildRole;
  provider: TeamProviderInput | null;
  matchScore: number;
}

export interface BuildTeam {
  assignments: RoleAssignment[];
  coverage: number; // % of roles filled
  filled: number;
  total: number;
}

function providerFillsRole(p: TeamProviderInput, role: BuildRole): boolean {
  const hay = [
    ...(p.capabilities ?? []),
    ...(p.capability_tags ?? []),
  ].join(' ').toLowerCase();
  // Lead role is satisfied by turnkey builders.
  if (role.key === 'lead' && p.provider_type === 'turnkey') return true;
  return role.keywords.some((k) => hay.includes(k));
}

export function assembleBuildTeam(ctx: MatchContext, providers: TeamProviderInput[]): BuildTeam {
  const used = new Set<string>();
  const assignments: RoleAssignment[] = BUILD_ROLES.map((role) => {
    const candidates = providers
      .filter((p) => providerFillsRole(p, role))
      .map((p) => ({ p, score: computeMatch(ctx, p).score }))
      // Prefer not reusing the same company across multiple roles where possible.
      .sort((a, b) => {
        const aUsed = used.has(a.p.id) ? 1 : 0;
        const bUsed = used.has(b.p.id) ? 1 : 0;
        if (aUsed !== bUsed) return aUsed - bUsed;
        return b.score - a.score;
      });
    const pick = candidates[0];
    if (pick) used.add(pick.p.id);
    return { role, provider: pick ? pick.p : null, matchScore: pick ? pick.score : 0 };
  });
  const filled = assignments.filter((a) => a.provider).length;
  const total = assignments.length;
  return { assignments, coverage: Math.round((filled / total) * 100), filled, total };
}

// ---------------------------------------------------------------------------
// PART 5 — INCLUSIVE ECONOMY
// ---------------------------------------------------------------------------
// Surfaces emerging / SME / locally-owned suppliers and pairs them with
// established partners so opportunity reaches beyond the incumbents.
export interface InclusiveProviderInput extends TeamProviderInput {
  maturity_level?: string | null;
  reach?: string | null;
}

// Maturity levels considered "emerging" (eligible for mentorship / JV uplift).
const EMERGING_MATURITY = new Set<string>([
  'Emerging Specialist',
  'Verified Local Contractor',
  'Regional Specialist',
]);

const ESTABLISHED_MATURITY = new Set<string>([
  'Enterprise Provider',
  'Turnkey Delivery Partner',
  'Global Strategic Partner',
]);

export function isInclusiveProvider(p: InclusiveProviderInput): boolean {
  return (p.ownership_attributes ?? []).length > 0 ||
    EMERGING_MATURITY.has(p.maturity_level ?? '') ||
    (p.reach ?? '') === 'emerging' || (p.reach ?? '') === 'local';
}

export function isEmergingProvider(p: InclusiveProviderInput): boolean {
  return EMERGING_MATURITY.has(p.maturity_level ?? '') ||
    (p.ownership_attributes ?? []).some((a) => /emerging|sme|youth|women|black/i.test(a)) ||
    (p.reach ?? '') === 'emerging';
}

export function isEstablishedProvider(p: InclusiveProviderInput): boolean {
  return ESTABLISHED_MATURITY.has(p.maturity_level ?? '') ||
    (p.reach ?? '') === 'global' || p.provider_type === 'turnkey';
}

export interface JvPairing {
  emerging: InclusiveProviderInput;
  mentor: InclusiveProviderInput | null;
  region: string;
  rationale: string;
}

export interface InclusiveEconomy {
  inclusive: InclusiveProviderInput[];
  emergingCount: number;
  inclusiveShare: number; // % of all providers flagged inclusive
  pairings: JvPairing[];
}

// Builds a snapshot of inclusive suppliers + suggested JV / mentorship pairings:
// each emerging supplier is matched to an established, JV-ready partner in the
// same region (or any JV-ready partner if none locally).
export function buildInclusiveEconomy(providers: InclusiveProviderInput[]): InclusiveEconomy {
  const inclusive = providers.filter(isInclusiveProvider);
  const emerging = providers.filter(isEmergingProvider);
  const established = providers.filter(isEstablishedProvider);
  const jvReady = established.filter((p) =>
    (p.ownership_attributes ?? []).some((a) => /joint-venture|mentorship/i.test(a)) ||
    isEstablishedProvider(p),
  );

  const pairings: JvPairing[] = emerging.map((e) => {
    const local = jvReady.filter((m) => m.id !== e.id && m.continent === e.continent);
    const pool = (local.length ? local : jvReady.filter((m) => m.id !== e.id));
    const mentor = pool
      .slice()
      .sort((a, b) => computeProviderScore(b).total - computeProviderScore(a).total)[0] ?? null;
    return {
      emerging: e,
      mentor,
      region: e.continent ?? 'Global',
      rationale: mentor
        ? `Pair with ${mentor.company_name} for ${e.continent ?? 'regional'} delivery capacity & mentorship`
        : 'No established JV partner available in this region yet',
    };
  });

  return {
    inclusive,
    emergingCount: emerging.length,
    inclusiveShare: providers.length ? Math.round((inclusive.length / providers.length) * 100) : 0,
    pairings,
  };
}

// ---------------------------------------------------------------------------
// PART 6 — EVIDENCE-BASED VERIFICATION
// ---------------------------------------------------------------------------
// Trust on CARROTT is earned through proof, not stars. Each verification badge is
// tied to a concrete piece of evidence a provider can supply. This module maps
// the evidence a provider declares to the badges they are eligible for, then
// computes a verification tier + readiness so buyers see exactly how a
// provider's claims are backed.

// Which evidence unlocks which badge (evidence keyword -> badge).
export const EVIDENCE_TO_BADGE: { evidence: string; badge: string }[] = [
  { evidence: 'Certifications', badge: 'Business Registration Verified' },
  { evidence: 'References', badge: 'Reference Checked' },
  { evidence: 'Project photos', badge: 'Project Evidence Verified' },
  { evidence: 'Completion letters', badge: 'Project Evidence Verified' },
  { evidence: 'Case studies', badge: 'Data Center Experience Verified' },
  { evidence: 'Commissioning records', badge: 'Commissioning Evidence Verified' },
  { evidence: 'OEM letters', badge: 'OEM Partner Verified' },
  { evidence: 'Safety records', badge: 'Safety File Verified' },
];

export const VERIFICATION_TIERS = [
  'Unverified',
  'Self-declared',
  'Evidence Submitted',
  'Independently Verified',
  'Fully Verified',
] as const;

export type VerificationTier = (typeof VERIFICATION_TIERS)[number];

export interface VerificationInput {
  verified?: boolean | null;
  evidence_types?: string[] | null;
  verification_badges?: string[] | null;
}

export interface VerificationStatus {
  tier: VerificationTier;
  readiness: number; // 0–100 — how complete the evidence trail is
  awardedBadges: string[];
  eligibleBadges: string[]; // evidence supplied but badge not yet awarded
  missingEvidence: string[]; // evidence not yet supplied
  trustScore: number; // 0–100 weighted trust signal
}

// Derives a provider's verification status from declared evidence + awarded
// badges. Eligible badges are those backed by evidence but awaiting review;
// awarded badges are confirmed proofs.
export function computeVerification(p: VerificationInput): VerificationStatus {
  const evidence = new Set(p.evidence_types ?? []);
  const awarded = new Set(p.verification_badges ?? []);

  // Badges the declared evidence makes the provider eligible for.
  const eligibleSet = new Set<string>();
  for (const { evidence: ev, badge } of EVIDENCE_TO_BADGE) {
    if (evidence.has(ev)) eligibleSet.add(badge);
  }
  const eligibleBadges = [...eligibleSet].filter((b) => !awarded.has(b));

  const missingEvidence = EVIDENCE_TYPES.filter((e) => !evidence.has(e));

  // Readiness blends how much evidence is supplied with how much is verified.
  const evidenceShare = EVIDENCE_TYPES.length
    ? (evidence.size / EVIDENCE_TYPES.length) * 50
    : 0;
  const badgeShare = VERIFICATION_BADGES.length
    ? (awarded.size / VERIFICATION_BADGES.length) * 50
    : 0;
  const readiness = Math.round(Math.min(evidenceShare + badgeShare, 100));

  // Trust score weights confirmed proofs more heavily than self-declarations.
  const trustScore = Math.round(
    Math.min(awarded.size * 9 + evidence.size * 3 + (p.verified ? 12 : 0), 100),
  );

  // Tier ladder.
  let tier: VerificationTier = 'Unverified';
  if (evidence.size > 0 || (p.verified ?? false)) tier = 'Self-declared';
  if (evidence.size >= 3) tier = 'Evidence Submitted';
  if (awarded.size >= 1) tier = 'Independently Verified';
  if (awarded.size >= 4 && (p.verified ?? false)) tier = 'Fully Verified';

  return {
    tier,
    readiness,
    awardedBadges: [...awarded],
    eligibleBadges,
    missingEvidence,
    trustScore,
  };
}

// ----- Part 9: Audit-to-Marketplace Gap Matching -----
// Maps each audit area (template section) to the marketplace capabilities a
// remediation partner would need to close findings in that area. Capabilities
// reference SPECIALIST_CAPABILITIES, TURNKEY_CAPABILITIES and CAPABILITY_TAGS
// so matching can run against any provider's declared scope.
export const AUDIT_AREA_CAPABILITIES: Record<string, string[]> = {
  'site-selection': ['Site clearing & earthworks', 'Paving & road works', 'Design & engineering'],
  perimeter: ['Fencing & perimeter walls', 'Security systems & access control', 'CCTV & surveillance'],
  'overall-site': ['Landscaping & external works', 'Paving & road works', 'Site clearing & earthworks'],
  'mv-area': ['Medium voltage switchgear', 'Electrical installation', 'Power distribution'],
  transformer: ['Transformers', 'Electrical installation', 'Power distribution'],
  avr: ['Power distribution', 'Electrical installation'],
  generator: ['Standby generators', 'Diesel/gas engines', 'Electrical installation'],
  fuel: ['Fuel systems & storage tanks', 'Mechanical piping'],
  'mep-water': ['Plumbing & drainage', 'Mechanical piping', 'Water treatment'],
  'fire-water': ['Fire suppression systems', 'Mechanical piping', 'Plumbing & drainage'],
  'water-treatment': ['Water treatment', 'Plumbing & drainage'],
  'outdoor-cooling': ['Chillers & cooling plant', 'CRAC/CRAH units', 'Mechanical piping'],
  'condenser-dx': ['CRAC/CRAH units', 'Chillers & cooling plant', 'Mechanical piping'],
  'main-reception': ['Security systems & access control', 'Internal partitions & drywall'],
  'passage-ways': ['Suspended ceilings', 'Painting & decorating', 'Internal partitions & drywall'],
  'data-halls': ['Raised access flooring', 'Containment & aisle systems', 'Structured cabling', 'Fire suppression systems'],
  'data-hall-mechanical': ['CRAC/CRAH units', 'Containment & aisle systems', 'Chillers & cooling plant'],
  mmr: ['Structured cabling', 'Fibre optic systems', 'Meet-me room fit-out'],
  delivery: ['Doors & door hardware', 'Paving & road works'],
  staging: ['Internal partitions & drywall', 'Suspended ceilings'],
  noc: ['Structured cabling', 'BMS & DCIM', 'Internal partitions & drywall'],
  soc: ['Security systems & access control', 'CCTV & surveillance', 'BMS & DCIM'],
  'power-distribution': ['Power distribution', 'Busbar systems', 'Electrical installation'],
  'ups-rectifier': ['UPS systems', 'Power distribution', 'Electrical installation'],
  battery: ['Battery systems', 'UPS systems', 'Electrical installation'],
  'pre-action': ['Fire suppression systems', 'Fire detection & alarm'],
  'fire-pump': ['Fire suppression systems', 'Mechanical piping', 'Fire detection & alarm'],
  'fire-cylinder': ['Fire suppression systems', 'Fire detection & alarm'],
  'distribution-boards-room': ['Power distribution', 'Electrical installation'],
};

export interface AuditGapSection {
  id: string;
  title: string;
  // Free-text content captured under risk-assessment / recommendation subsections.
  riskText?: string;
  shortTermText?: string;
  longTermText?: string;
}

export interface AuditGap {
  sectionId: string;
  title: string;
  severity: 'high' | 'medium' | 'low';
  summary: string;
  capabilities: string[];
}

// Determine which audit areas have open findings worth taking to market.
// A section is a "gap" when it has any risk or recommendation content.
export function deriveAuditGaps(sections: AuditGapSection[]): AuditGap[] {
  const gaps: AuditGap[] = [];
  for (const s of sections) {
    const risk = (s.riskText ?? '').trim();
    const shortT = (s.shortTermText ?? '').trim();
    const longT = (s.longTermText ?? '').trim();
    if (!risk && !shortT && !longT) continue;

    // Severity: risk content present = high; only short-term = medium; else low.
    let severity: AuditGap['severity'] = 'low';
    if (risk) severity = 'high';
    else if (shortT) severity = 'medium';

    const summary = (risk || shortT || longT).slice(0, 220);
    const capabilities = AUDIT_AREA_CAPABILITIES[s.id] ?? [];
    gaps.push({ sectionId: s.id, title: s.title, severity, summary, capabilities });
  }
  // High severity first.
  const order = { high: 0, medium: 1, low: 2 };
  return gaps.sort((a, b) => order[a.severity] - order[b.severity]);
}

export interface GapProviderInput {
  id: string;
  company_name: string;
  provider_type: string;
  continent: string;
  country?: string | null;
  capabilities?: string[] | null;
  capability_tags?: string[] | null;
  specialist_category?: string | null;
  score?: number | null;
}

export interface GapMatch {
  provider: GapProviderInput;
  covered: string[];
  coverage: number; // 0-100 % of the gap's capabilities this provider covers
}

// Match providers to a single gap's required capabilities.
export function matchGapProviders(gap: AuditGap, providers: GapProviderInput[]): GapMatch[] {
  if (gap.capabilities.length === 0) return [];
  const need = gap.capabilities.map((c) => c.toLowerCase());
  const out: GapMatch[] = [];
  for (const p of providers) {
    const have = new Set(
      [
        ...(p.capabilities ?? []),
        ...(p.capability_tags ?? []),
        p.specialist_category ?? '',
      ]
        .filter(Boolean)
        .map((c) => c.toLowerCase()),
    );
    const covered = gap.capabilities.filter((c) => have.has(c.toLowerCase()));
    if (covered.length === 0) continue;
    out.push({
      provider: p,
      covered,
      coverage: Math.round((covered.length / need.length) * 100),
    });
  }
  return out
    .sort((a, b) => b.coverage - a.coverage || (b.provider.score ?? 0) - (a.provider.score ?? 0))
    .slice(0, 5);
}

export interface AuditGapSummary {
  totalGaps: number;
  highSeverity: number;
  coveredGaps: number; // gaps with at least one matching provider
  uncoveredGaps: number;
}

export function summariseGapCoverage(gaps: AuditGap[], providers: GapProviderInput[]): AuditGapSummary {
  let covered = 0;
  let high = 0;
  for (const g of gaps) {
    if (g.severity === 'high') high += 1;
    if (matchGapProviders(g, providers).length > 0) covered += 1;
  }
  return {
    totalGaps: gaps.length,
    highSeverity: high,
    coveredGaps: covered,
    uncoveredGaps: gaps.length - covered,
  };
}

// ----- Part 10: Data Center Intelligence Layer -----
// Interprets the live provider population into actionable market intelligence:
// regional strength, supply coverage gaps, scarce skills and the emerging-
// supplier opportunity. Operates on whatever providers are loaded — no extra
// queries required.
export interface IntelProviderInput {
  id: string;
  continent: string;
  provider_type: string;
  capabilities?: string[] | null;
  capability_tags?: string[] | null;
  specialist_category?: string | null;
  score?: number | null;
  maturity_level?: string | null;
  ownership_attributes?: string[] | null;
  company_size?: string | null;
  verified?: boolean | null;
}

export interface RegionStrength {
  continent: string;
  providerCount: number;
  avgScore: number;
  verifiedCount: number;
  strength: 'strong' | 'developing' | 'scarce';
}

export interface SkillSupply {
  capability: string;
  providerCount: number;
}

export interface MarketplaceIntelligence {
  totalProviders: number;
  regionStrength: RegionStrength[];
  coverageGaps: string[]; // capabilities with zero providers
  scarceSkills: SkillSupply[]; // capabilities with 1–2 providers
  emergingSuppliers: number;
  emergingShare: number; // % of providers that are emerging/SME/local
  verifiedShare: number; // % of providers verified
}

function providerCapabilitySet(p: IntelProviderInput): Set<string> {
  return new Set(
    [...(p.capabilities ?? []), ...(p.capability_tags ?? []), p.specialist_category ?? '']
      .filter(Boolean)
      .map((c) => c.toLowerCase()),
  );
}

export function computeMarketplaceIntelligence(
  providers: IntelProviderInput[],
): MarketplaceIntelligence {
  const total = providers.length;

  // Region strength.
  const regionStrength: RegionStrength[] = CONTINENTS.map((continent) => {
    const inRegion = providers.filter((p) => p.continent === continent);
    const count = inRegion.length;
    const avgScore = count
      ? Math.round(inRegion.reduce((s, p) => s + (p.score ?? 0), 0) / count)
      : 0;
    const verifiedCount = inRegion.filter((p) => p.verified).length;
    let strength: RegionStrength['strength'] = 'scarce';
    if (count >= 5 && avgScore >= 50) strength = 'strong';
    else if (count >= 2) strength = 'developing';
    return { continent, providerCount: count, avgScore, verifiedCount, strength };
  }).sort((a, b) => b.providerCount - a.providerCount);

  // Coverage across every specialist discipline.
  const supply = new Map<string, number>();
  for (const cap of SPECIALIST_CAPABILITIES) supply.set(cap, 0);
  for (const p of providers) {
    const have = providerCapabilitySet(p);
    for (const cap of SPECIALIST_CAPABILITIES) {
      if (have.has(cap.toLowerCase())) supply.set(cap, (supply.get(cap) ?? 0) + 1);
    }
  }
  const coverageGaps = [...supply.entries()].filter(([, n]) => n === 0).map(([c]) => c);
  const scarceSkills = [...supply.entries()]
    .filter(([, n]) => n >= 1 && n <= 2)
    .map(([capability, providerCount]) => ({ capability, providerCount }))
    .sort((a, b) => a.providerCount - b.providerCount);

  // Inclusive economy signal.
  const emergingSuppliers = providers.filter((p) => {
    const maturity = (p.maturity_level ?? '').toLowerCase();
    const small = ['1–10', '11–50'].includes(p.company_size ?? '');
    const attrs = p.ownership_attributes ?? [];
    return maturity.includes('emerging') || maturity.includes('local') || small || attrs.length > 0;
  }).length;

  const verifiedCount = providers.filter((p) => p.verified).length;

  return {
    totalProviders: total,
    regionStrength,
    coverageGaps,
    scarceSkills,
    emergingSuppliers,
    emergingShare: total ? Math.round((emergingSuppliers / total) * 100) : 0,
    verifiedShare: total ? Math.round((verifiedCount / total) * 100) : 0,
  };
}

// ============================================================================
// Part 15 — Build Intelligence (part of the Data Center Intelligence Layer)
// Interprets the live provider population against the core build disciplines to
// expose which roles are well-supplied, scarce or completely unsupplied, plus a
// procurement-complexity read and the long-lead disciplines to plan early.
// ============================================================================

export type BuildRoleSupplyLevel = 'unsupplied' | 'scarce' | 'covered' | 'strong';

export interface BuildRoleSupply {
  key: string;
  label: string;
  providerCount: number;
  level: BuildRoleSupplyLevel;
  longLead: boolean;
}

export interface BuildIntelligence {
  roles: BuildRoleSupply[];
  filledRoles: number;
  totalRoles: number;
  unsupplied: string[]; // role labels with no provider
  scarce: string[]; // role labels with 1–2 providers
  longLeadAtRisk: string[]; // long-lead role labels that are scarce/unsupplied
  procurementComplexity: 'low' | 'moderate' | 'high';
  readinessScore: number; // 0–100 supply readiness across roles
}

// Disciplines that typically carry long manufacturing / delivery lead times and
// therefore need early engagement in any data center build programme.
const LONG_LEAD_ROLES = new Set<string>(['power', 'backup', 'cooling']);

function intelFillsRole(p: IntelProviderInput, role: BuildRole): boolean {
  const hay = [...(p.capabilities ?? []), ...(p.capability_tags ?? []), p.specialist_category ?? '']
    .join(' ')
    .toLowerCase();
  if (role.key === 'lead' && p.provider_type === 'turnkey') return true;
  return role.keywords.some((k) => hay.includes(k));
}

export function computeBuildIntelligence(providers: IntelProviderInput[]): BuildIntelligence {
  const roles: BuildRoleSupply[] = BUILD_ROLES.map((role) => {
    const providerCount = providers.filter((p) => intelFillsRole(p, role)).length;
    let level: BuildRoleSupplyLevel = 'unsupplied';
    if (providerCount >= 4) level = 'strong';
    else if (providerCount >= 3) level = 'covered';
    else if (providerCount >= 1) level = 'scarce';
    return { key: role.key, label: role.label, providerCount, level, longLead: LONG_LEAD_ROLES.has(role.key) };
  });

  const filledRoles = roles.filter((r) => r.providerCount > 0).length;
  const totalRoles = roles.length;
  const unsupplied = roles.filter((r) => r.providerCount === 0).map((r) => r.label);
  const scarce = roles.filter((r) => r.providerCount >= 1 && r.providerCount <= 2).map((r) => r.label);
  const longLeadAtRisk = roles
    .filter((r) => r.longLead && r.providerCount <= 2)
    .map((r) => r.label);

  const readinessScore = totalRoles
    ? Math.round(
        (roles.reduce((s, r) => s + Math.min(r.providerCount, 4), 0) / (totalRoles * 4)) * 100,
      )
    : 0;

  let procurementComplexity: BuildIntelligence['procurementComplexity'] = 'low';
  if (unsupplied.length >= 3 || longLeadAtRisk.length >= 2) procurementComplexity = 'high';
  else if (unsupplied.length >= 1 || scarce.length >= 3) procurementComplexity = 'moderate';

  return {
    roles,
    filledRoles,
    totalRoles,
    unsupplied,
    scarce,
    longLeadAtRisk,
    procurementComplexity,
    readinessScore,
  };
}

// Interpretive intelligence dimensions — frameworks CARROTT applies to every
// project so owners see what drives risk even before data is captured. These
// are static decision frameworks (not live counts), surfaced in the UI.
export interface IntelDimension {
  label: string;
  detail: string;
}

export const SITE_INTELLIGENCE_DIMENSIONS: IntelDimension[] = [
  { label: 'Power availability', detail: 'Grid capacity, substation distance, time-to-power and constraint risk.' },
  { label: 'Fibre proximity', detail: 'Carrier routes, diversity and last-mile connectivity.' },
  { label: 'Water availability', detail: 'Supply for cooling, drought exposure and discharge permits.' },
  { label: 'Climate & flood risk', detail: 'Temperature profile, flood zones and extreme-weather exposure.' },
  { label: 'Access & logistics', detail: 'Road access for heavy plant, crane access and delivery routing.' },
  { label: 'Permitting complexity', detail: 'Zoning, environmental approvals and authority lead times.' },
  { label: 'Grid reliability', detail: 'Outage history, redundancy of feeds and quality of supply.' },
  { label: 'Security environment', detail: 'Site security, regional stability and physical threat profile.' },
];

export const OPERATIONS_INTELLIGENCE_DIMENSIONS: IntelDimension[] = [
  { label: 'Maintenance maturity', detail: 'Preventive vs reactive regime, vendor coverage and spares strategy.' },
  { label: 'Incident history', detail: 'Outage frequency, root-cause discipline and corrective tracking.' },
  { label: 'Compliance drift', detail: 'Time since last audit, open findings and certification currency.' },
  { label: 'SLA risk', detail: 'Headroom against availability commitments and escalation readiness.' },
  { label: 'Energy performance', detail: 'PUE trend, efficiency measures and ISO 50001 alignment.' },
  { label: 'Capacity trend', detail: 'Utilisation growth, stranded capacity and headroom runway.' },
];


// ============================================================================
// Part 11 — Global Data Center Capability Map
// A region × MEP-family coverage matrix that turns the live provider population
// into a world map of supply density, so owners can see where each family of
// capability is strong, thin, or entirely absent across continents.
// ============================================================================

export type CoverageLevel = 'none' | 'thin' | 'moderate' | 'strong';

export interface FamilyCoverage {
  family: string;
  providerCount: number; // distinct providers in this region covering the family
  itemsCovered: number; // distinct disciplines in the family with ≥1 provider
  totalItems: number; // disciplines defined in the family
  level: CoverageLevel;
}

export interface RegionCapability {
  continent: string;
  providerCount: number;
  families: FamilyCoverage[];
  coveredFamilies: number; // families with at least thin coverage
  totalFamilies: number;
  topFamily: string | null; // strongest family in the region
  coverageScore: number; // 0–100 overall family coverage for the region
}

export interface CapabilityMap {
  totalProviders: number;
  regions: RegionCapability[];
  bestRegion: string | null; // highest coverage score
  globalGaps: string[]; // families with zero providers anywhere
}

function coverageLevel(itemsCovered: number, totalItems: number, providerCount: number): CoverageLevel {
  if (providerCount === 0 || itemsCovered === 0) return 'none';
  const ratio = totalItems ? itemsCovered / totalItems : 0;
  if (ratio >= 0.5 && providerCount >= 3) return 'strong';
  if (ratio >= 0.25 || providerCount >= 2) return 'moderate';
  return 'thin';
}

export function computeCapabilityMap(providers: IntelProviderInput[]): CapabilityMap {
  const total = providers.length;

  const regions: RegionCapability[] = CONTINENTS.map((continent) => {
    const inRegion = providers.filter((p) => p.continent === continent);

    const families: FamilyCoverage[] = SPECIALIST_GROUPS.map((group) => {
      const itemSet = new Set(group.items.map((i) => i.toLowerCase()));
      const coveredItems = new Set<string>();
      const contributingProviders = new Set<string>();

      for (const p of inRegion) {
        const have = providerCapabilitySet(p);
        let contributes = false;
        for (const item of itemSet) {
          if (have.has(item)) {
            coveredItems.add(item);
            contributes = true;
          }
        }
        if (contributes) contributingProviders.add(p.id);
      }

      const providerCount = contributingProviders.size;
      const itemsCovered = coveredItems.size;
      return {
        family: group.family,
        providerCount,
        itemsCovered,
        totalItems: group.items.length,
        level: coverageLevel(itemsCovered, group.items.length, providerCount),
      };
    });

    const covered = families.filter((f) => f.level !== 'none');
    const topFamily = [...families].sort(
      (a, b) => b.providerCount - a.providerCount || b.itemsCovered - a.itemsCovered,
    )[0];
    const coverageScore = families.length
      ? Math.round(
          (families.reduce(
            (s, f) => s + (f.totalItems ? f.itemsCovered / f.totalItems : 0),
            0,
          ) /
            families.length) *
            100,
        )
      : 0;

    return {
      continent,
      providerCount: inRegion.length,
      families,
      coveredFamilies: covered.length,
      totalFamilies: families.length,
      topFamily: topFamily && topFamily.providerCount > 0 ? topFamily.family : null,
      coverageScore,
    };
  }).sort((a, b) => b.coverageScore - a.coverageScore);

  const bestRegion = regions.find((r) => r.coverageScore > 0)?.continent ?? null;

  const globalGaps = SPECIALIST_GROUPS.filter((group) =>
    regions.every(
      (r) => (r.families.find((f) => f.family === group.family)?.providerCount ?? 0) === 0,
    ),
  ).map((g) => g.family);

  return { totalProviders: total, regions, bestRegion, globalGaps };
}

// ---------------------------------------------------------------------------
// PART 12 — SKILL & TALENT MARKETPLACE (individual specialists)
// ---------------------------------------------------------------------------
// Individual professionals, not only companies, so smaller specialists can
// participate in the inclusive economy without being a large company.

export const TALENT_ROLES = [
  'Commissioning engineer',
  'Project manager',
  'Data center auditor',
  'Electrical engineer',
  'Mechanical engineer',
  'BMS / DCIM specialist',
  'Fire protection specialist',
  'Fibre technician',
  'UPS technician',
  'Generator technician',
  'Security systems specialist',
  'Quantity surveyor',
  'HSE officer',
  'Design reviewer',
  'Energy consultant',
] as const;
export type TalentRole = (typeof TALENT_ROLES)[number];

export const TALENT_EXPERIENCE_LEVELS = [
  'Entry (0–2 yrs)',
  'Mid (3–6 yrs)',
  'Senior (7–12 yrs)',
  'Lead / Principal (13+ yrs)',
] as const;
export type TalentExperienceLevel = (typeof TALENT_EXPERIENCE_LEVELS)[number];

// Competence levels used by turnkey builders to assemble a team by discipline.
export const TALENT_LEVELS = [
  'Level 1 · Engineer',
  'Level 2 · Technician',
  'Level 3 · General labour',
] as const;
export type TalentLevel = (typeof TALENT_LEVELS)[number];

// Disciplines a person works in, across the data-center trades.
export const TALENT_DISCIPLINES = [
  'Electrical',
  'Mechanical / Cooling',
  'Controls / BMS / DCIM',
  'Fire protection',
  'Structured cabling & fibre',
  'Security systems',
  'Civil & structural',
  'Commissioning',
  'Project management',
  'Health & safety',
  'Energy & sustainability',
  'Audit & compliance',
] as const;
export type TalentDiscipline = (typeof TALENT_DISCIPLINES)[number];

// Non-data-center sectors people may have prior experience in.
export const NON_DC_SECTORS = [
  'Commercial buildings',
  'Industrial / manufacturing',
  'Oil, gas & petrochemical',
  'Utilities & power generation',
  'Healthcare',
  'Telecommunications',
  'Mining',
  'Transport & rail',
  'Marine / offshore',
  'Renewables',
] as const;

// Competence strength (0–100) for the capability bar shown to turnkey builders.
export function computeCompetence(t: {
  years_experience?: number;
  competence_level?: string | null;
  skills?: string[];
  certifications?: string[];
  dc_experience?: string[];
  dc_experience_text?: string | null;
}): number {
  const years = Math.min((t.years_experience ?? 0) * 3, 35);
  const levelBoost =
    t.competence_level?.startsWith('Level 1') ? 20 :
    t.competence_level?.startsWith('Level 2') ? 12 :
    t.competence_level?.startsWith('Level 3') ? 5 : 0;
  const skills = Math.min((t.skills ?? []).length * 2.5, 15);
  const certs = Math.min((t.certifications ?? []).length * 4, 16);
  const dcSectors = Math.min((t.dc_experience ?? []).length * 1.5, 9);
  const dcDepth = (t.dc_experience_text ?? '').length > 120 ? 5 : (t.dc_experience_text ?? '').length > 0 ? 2 : 0;
  return Math.round(Math.min(years + levelBoost + skills + certs + dcSectors + dcDepth, 100));
}

// ---- Supplier equipment price list (visible to turnkey builders only) ----

// Categories a specialist supplier can file equipment under.
export const EQUIPMENT_CATEGORIES = [
  'Power — UPS & batteries',
  'Power — Generators',
  'Power — Switchgear (MV/LV)',
  'Power — Busbar & distribution',
  'Cooling — CRAC/CRAH',
  'Cooling — Chillers',
  'Cooling — Liquid / immersion',
  'Racks & enclosures',
  'Structured cabling & fibre',
  'Fire detection & suppression',
  'Security & access control',
  'BMS / DCIM / controls',
  'Civil & structural',
  'Monitoring & metering',
  'Other',
] as const;
export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export const EQUIPMENT_UNITS = ['each', 'per kW', 'per MW', 'per metre', 'per rack', 'per m²', 'lot'] as const;

export const EQUIPMENT_CURRENCIES = ['USD', 'EUR', 'GBP', 'ZAR', 'AED', 'SGD', 'INR'] as const;

export interface ParsedEquipmentRow {
  name: string;
  category?: string;
  sku?: string;
  unit?: string;
  currency?: string;
  list_price: number;
  lead_time_weeks?: number;
  source_url?: string;
  description?: string;
}

// Lightweight CSV parser (handles quoted fields and commas). Maps common
// header names to equipment fields so suppliers can import external price lists.
export function parseEquipmentCsv(text: string): ParsedEquipmentRow[] {
  const rows: string[][] = [];
  let field = '';
  let row: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += c; }
    } else if (c === '"') { inQuotes = true; }
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else { field += c; }
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((f) => f.trim() !== '')) rows.push(row); }
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const find = (...names: string[]) => headers.findIndex((h) => names.some((n) => h === n || h.includes(n)));
  const iName = find('name', 'item', 'product', 'description');
  const iCat = find('category', 'type');
  const iSku = find('sku', 'code', 'part');
  const iUnit = find('unit', 'uom');
  const iCur = find('currency', 'ccy');
  const iPrice = find('price', 'unit price', 'list price', 'cost', 'amount');
  const iLead = find('lead', 'lead time', 'weeks');
  const iUrl = find('url', 'link', 'source');
  const iDesc = find('notes', 'detail', 'spec');

  const out: ParsedEquipmentRow[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const name = (iName >= 0 ? cells[iName] : cells[0] || '').trim();
    if (!name) continue;
    const priceRaw = iPrice >= 0 ? cells[iPrice] : '';
    const price = parseFloat((priceRaw || '').replace(/[^0-9.\-]/g, '')) || 0;
    out.push({
      name,
      category: iCat >= 0 ? cells[iCat]?.trim() : undefined,
      sku: iSku >= 0 ? cells[iSku]?.trim() : undefined,
      unit: iUnit >= 0 ? cells[iUnit]?.trim() : undefined,
      currency: iCur >= 0 ? cells[iCur]?.trim().toUpperCase() : undefined,
      list_price: price,
      lead_time_weeks: iLead >= 0 ? parseInt((cells[iLead] || '').replace(/[^0-9]/g, '')) || undefined : undefined,
      source_url: iUrl >= 0 ? cells[iUrl]?.trim() : undefined,
      description: iDesc >= 0 ? cells[iDesc]?.trim() : undefined,
    });
  }
  return out;
}


export const TALENT_SKILLS = [
  'Power distribution (MV/LV)',
  'UPS & battery systems',
  'Generators & fuel systems',
  'Cooling & airflow (CRAC/CRAH)',
  'Liquid / immersion cooling',
  'Fire detection & suppression',
  'Structured cabling & fibre',
  'BMS / DCIM integration',
  'Security & access control',
  'Earthing & lightning protection',
  'Civil & structural',
  'White space fit-out',
  'Commissioning (Cx)',
  'Energy efficiency & PUE',
  'Project & programme management',
  'Health, safety & environment',
  'Quantity surveying & cost',
  'TIA-942 / Uptime auditing',
] as const;
export type TalentSkill = (typeof TALENT_SKILLS)[number];

export interface TalentScoreInput {
  years_experience?: number;
  experience_level?: string | null;
  skills?: string[];
  certifications?: string[];
  standards?: string[];
  dc_experience?: string[];
  summary?: string | null;
  references_text?: string | null;
  verified?: boolean;
}

// Profile-depth score (0–100): rewards verifiable, well-documented profiles.
export function computeTalentScore(t: TalentScoreInput): number {
  const experience = Math.min((t.years_experience ?? 0) * 1.5, 30);
  const skills = Math.min((t.skills ?? []).length * 3, 20);
  const certs = Math.min((t.certifications ?? []).length * 4, 16);
  const standards = Math.min((t.standards ?? []).length * 2, 12);
  const sectors = Math.min((t.dc_experience ?? []).length * 1.5, 9);
  const documentation =
    ((t.summary ?? '').length > 120 ? 5 : (t.summary ?? '').length > 0 ? 2 : 0) +
    ((t.references_text ?? '').length > 0 ? 3 : 0);
  const verified = t.verified ? 5 : 0;
  return Math.round(
    Math.min(experience + skills + certs + standards + sectors + documentation + verified, 100),
  );
}



// ---------------------------------------------------------------------------
// PART 13 — LEARNING + CERTIFICATION PATHWAYS (CARROTT Academy)
// ---------------------------------------------------------------------------
// Structured, role-based learning routes so emerging specialists can build the
// competence the data-center sector is short of — not just connect those who
// are already established. Each pathway maps to a TALENT role and standards.

export type LearningLevel = 'Foundation' | 'Practitioner' | 'Specialist' | 'Expert';

export interface LearningStep {
  title: string;
  detail: string;
  /** Standards / references this step builds toward. */
  standards?: string[];
}

export interface LearningPathway {
  id: string;
  title: string;
  /** Aligns to a TALENT_ROLES value so talent profiles can link a pathway. */
  role: TalentRole;
  level: LearningLevel;
  summary: string;
  targetCertification: string;
  outcomes: string[];
  steps: LearningStep[];
}

export const LEARNING_PATHWAYS: LearningPathway[] = [
  {
    id: 'foundations',
    title: 'Data Center Fundamentals',
    role: 'Design reviewer',
    level: 'Foundation',
    summary:
      'The entry route for anyone new to the sector — terminology, topology, tiers and the building blocks of a critical facility.',
    targetCertification: 'CDCP (Certified Data Centre Professional) readiness',
    outcomes: [
      'Explain power, cooling, space and connectivity as a system',
      'Read a single-line diagram and a basic floor plan',
      'Describe Tier / Rated topologies and what redundancy means',
    ],
    steps: [
      { title: 'Critical facility anatomy', detail: 'White space, grey space, MEP, support areas.' },
      { title: 'Availability & redundancy', detail: 'N, N+1, 2N, concurrent maintainability, fault tolerance.', standards: ['Uptime Tier', 'TIA-942'] },
      { title: 'Power chain overview', detail: 'Utility → MV/LV → UPS → PDU → rack.', standards: ['EN / IEC electrical standards'] },
      { title: 'Cooling overview', detail: 'Heat rejection, airflow containment, ASHRAE envelopes.', standards: ['ASHRAE TC 9.9'] },
      { title: 'Standards landscape', detail: 'Where TIA-942, Uptime and ISO families apply.', standards: ['TIA-942', 'ISO 27001'] },
    ],
  },
  {
    id: 'commissioning',
    title: 'Commissioning Engineer Pathway',
    role: 'Commissioning engineer',
    level: 'Specialist',
    summary:
      'From Level 1 factory testing to Level 5 integrated systems testing for a live-ready facility.',
    targetCertification: 'Commissioning (Cx) competence portfolio',
    outcomes: [
      'Plan and run L1–L5 commissioning',
      'Build scripts for integrated systems testing (IST)',
      'Produce defensible commissioning evidence',
    ],
    steps: [
      { title: 'Cx levels L1–L5', detail: 'Factory, site acceptance, functional, integrated.' },
      { title: 'Power system testing', detail: 'Load banks, transfer tests, battery autonomy.', standards: ['EN / IEC electrical standards'] },
      { title: 'Cooling & airflow validation', detail: 'Capacity, failover, CFD vs measured.', standards: ['ASHRAE TC 9.9'] },
      { title: 'Integrated systems testing', detail: 'Black-building tests, pull-the-plug scenarios.', standards: ['Uptime Tier'] },
      { title: 'Evidence & handover', detail: 'Cx records that satisfy audit and certification.', standards: ['TIA-942'] },
    ],
  },
  {
    id: 'auditor',
    title: 'Data Center Auditor Pathway',
    role: 'Data center auditor',
    level: 'Expert',
    summary:
      'Become the person who can assess a facility against TIA-942 and Uptime and report defensibly.',
    targetCertification: 'TIA-942 / Uptime audit competence',
    outcomes: [
      'Run a structured facility assessment',
      'Map findings to risk and remediation',
      'Write audit-grade evidence and reports',
    ],
    steps: [
      { title: 'Assessment methodology', detail: 'Scoping, sampling, evidence capture.', standards: ['TIA-942'] },
      { title: 'Architectural & telecom', detail: 'Pathways, spaces, redundancy classes.', standards: ['TIA-942'] },
      { title: 'Electrical & mechanical review', detail: 'Capacity, redundancy, single points of failure.', standards: ['Uptime Tier'] },
      { title: 'Security & operations', detail: 'Access control, monitoring, procedures.', standards: ['ISO 27001', 'ISO 22301'] },
      { title: 'Reporting & risk rating', detail: 'Findings → severity → remediation roadmap.' },
    ],
  },
  {
    id: 'electrical',
    title: 'Critical Power Specialist',
    role: 'Electrical engineer',
    level: 'Specialist',
    summary: 'MV/LV distribution, UPS, generators and earthing for resilient power.',
    targetCertification: 'Critical power design & install competence',
    outcomes: [
      'Design a resilient power chain to a target Tier',
      'Specify UPS, generator and switchgear correctly',
      'Apply earthing and protection standards',
    ],
    steps: [
      { title: 'MV/LV distribution', detail: 'Transformers, switchboards, selectivity.', standards: ['EN / IEC electrical standards'] },
      { title: 'UPS & battery systems', detail: 'Topologies, autonomy, maintenance bypass.' },
      { title: 'Generators & fuel', detail: 'Sizing, fuel autonomy, compliance.' },
      { title: 'Earthing & protection', detail: 'Lightning, bonding, labelling.', standards: ['EN / IEC electrical standards'] },
      { title: 'Energy efficiency', detail: 'Losses, PUE contribution, metering.', standards: ['ISO 50001'] },
    ],
  },
  {
    id: 'cooling',
    title: 'Cooling & Thermal Specialist',
    role: 'Mechanical engineer',
    level: 'Specialist',
    summary: 'Air, liquid and immersion cooling for conventional and AI/HPC density.',
    targetCertification: 'Thermal management competence',
    outcomes: [
      'Select cooling for a given rack density',
      'Apply ASHRAE envelopes and containment',
      'Plan for AI/HPC liquid cooling',
    ],
    steps: [
      { title: 'Heat & airflow basics', detail: 'Hot/cold aisle, containment, bypass.', standards: ['ASHRAE TC 9.9'] },
      { title: 'Mechanical plant', detail: 'CRAC/CRAH, chillers, free cooling.' },
      { title: 'Liquid & immersion', detail: 'Direct-to-chip, rear-door, immersion for AI.' },
      { title: 'Water & efficiency', detail: 'WUE, PUE, resilience of cooling.', standards: ['ISO 50001'] },
    ],
  },
  {
    id: 'operations',
    title: 'Operations & Energy Pathway',
    role: 'Energy consultant',
    level: 'Practitioner',
    summary: 'Run a facility well — maintenance maturity, monitoring and energy performance.',
    targetCertification: 'Operations & sustainability competence',
    outcomes: [
      'Build a maintenance and monitoring regime',
      'Track and improve PUE / WUE',
      'Manage compliance drift and SLAs',
    ],
    steps: [
      { title: 'Maintenance maturity', detail: 'Planned, predictive, MOP/SOP/EOP.', standards: ['ISO 22301'] },
      { title: 'Monitoring & DCIM', detail: 'Telemetry, alarms, capacity trending.' },
      { title: 'Energy performance', detail: 'PUE, WUE, carbon reporting.', standards: ['ISO 50001'] },
      { title: 'Compliance & SLAs', detail: 'Drift control, incident management.', standards: ['ISO 27001'] },
    ],
  },
];

export const LEARNING_LEVELS: LearningLevel[] = ['Foundation', 'Practitioner', 'Specialist', 'Expert'];

export function pathwayProgressPercent(completed: number[], total: number): number {
  if (!total) return 0;
  const done = new Set(completed.filter((i) => i >= 0 && i < total)).size;
  return Math.round((done / total) * 100);
}

// ============================================================================
// Part 21 — Capability & Demand Intelligence Digest
// Turns the platform's existing data into a personalised, actionable feed of
// signals. Reuses build/marketplace intelligence and provider scoring. Pure —
// no I/O — so it is easy to test and cheap to recompute.
// ============================================================================

export type InsightSeverity = 'critical' | 'warning' | 'opportunity' | 'info';
export type InsightCategory =
  | 'opportunity'
  | 'reputation'
  | 'verification'
  | 'market'
  | 'supply';

export interface Insight {
  id: string;
  severity: InsightSeverity;
  category: InsightCategory;
  title: string;
  body: string;
  action?: { label: string; tab: string };
}

export interface DigestProvider extends IntelProviderInput {
  created_by?: string | null;
  company_name?: string | null;
  avg_rating?: number | null;
  review_count?: number | null;
  created_at?: string | null;
}

export interface DigestOpportunity {
  id: string;
  title: string;
  continent?: string | null;
  capabilities_needed?: string[] | null;
  status?: string | null;
  created_at?: string | null;
}

export interface DigestContext {
  userId?: string | null;
  providers: DigestProvider[];
  opportunities?: DigestOpportunity[];
}

export interface InsightDigest {
  persona: 'provider' | 'planner';
  insights: Insight[];
  myProviderCount: number;
}

const SEVERITY_ORDER: Record<InsightSeverity, number> = {
  critical: 0,
  warning: 1,
  opportunity: 2,
  info: 3,
};

function daysAgo(iso?: string | null): number {
  if (!iso) return Infinity;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return Infinity;
  return (Date.now() - t) / 86_400_000;
}

function opportunityMatchesProvider(o: DigestOpportunity, p: DigestProvider): boolean {
  const sameRegion = o.continent && o.continent === p.continent;
  const need = (o.capabilities_needed ?? []).map((c) => c.toLowerCase());
  const have = providerCapabilitySet(p);
  const capMatch = need.some((c) => have.has(c));
  return Boolean(sameRegion || capMatch);
}

export function computeInsightDigest(ctx: DigestContext): InsightDigest {
  const { userId, providers, opportunities = [] } = ctx;
  const myProviders = userId ? providers.filter((p) => p.created_by === userId) : [];
  const persona: InsightDigest['persona'] = myProviders.length > 0 ? 'provider' : 'planner';
  const insights: Insight[] = [];

  const activeOpps = opportunities.filter((o) => (o.status ?? 'open') === 'open');
  const build = computeBuildIntelligence(providers);
  const market = computeMarketplaceIntelligence(providers);

  // ---- Provider-centric signals ----
  if (persona === 'provider') {
    for (const mine of myProviders) {
      const name = mine.company_name ?? 'Your company';

      // Matching opportunities.
      const matches = activeOpps.filter((o) => opportunityMatchesProvider(o, mine));
      if (matches.length > 0) {
        insights.push({
          id: `opp-${mine.id}`,
          severity: 'opportunity',
          category: 'opportunity',
          title: `${matches.length} open ${matches.length === 1 ? 'opportunity matches' : 'opportunities match'} ${name}`,
          body: matches
            .slice(0, 3)
            .map((m) => `• ${m.title}`)
            .join('\n'),
          action: { label: 'View opportunities', tab: 'opportunities' },
        });
      }

      // Continental ranking by score.
      const region = providers
        .filter((p) => p.continent === mine.continent)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
      const rank = region.findIndex((p) => p.id === mine.id) + 1;
      if (rank > 1 && region.length > 1) {
        const ahead = region[rank - 2];
        const gap = Math.max(0, (ahead?.score ?? 0) - (mine.score ?? 0));
        insights.push({
          id: `rank-${mine.id}`,
          severity: rank > 3 ? 'warning' : 'info',
          category: 'reputation',
          title: `${name} ranks #${rank} of ${region.length} in ${mine.continent}`,
          body: gap > 0
            ? `You're ${gap} point${gap === 1 ? '' : 's'} behind #${rank - 1}. Add evidence, capabilities or capacity to climb.`
            : `Tighten your passport with evidence and reviews to move up.`,
          action: { label: 'Improve score', tab: 'analytics' },
        });
      } else if (rank === 1 && region.length > 1) {
        insights.push({
          id: `rank-${mine.id}`,
          severity: 'info',
          category: 'reputation',
          title: `${name} is #1 in ${mine.continent}`,
          body: `You lead your region. Keep evidence and reviews fresh to hold the top spot.`,
          action: { label: 'View analytics', tab: 'analytics' },
        });
      }

      // Reviews / reputation.
      if ((mine.review_count ?? 0) === 0) {
        insights.push({
          id: `rev-${mine.id}`,
          severity: 'warning',
          category: 'reputation',
          title: `${name} has no reviews yet`,
          body: `Proof-based reviews lift your ranking and buyer trust. Invite a past client to leave one.`,
          action: { label: 'Open reviews', tab: 'reviews' },
        });
      } else if ((mine.avg_rating ?? 0) > 0 && (mine.avg_rating ?? 0) < 3.5) {
        insights.push({
          id: `rev-${mine.id}`,
          severity: 'warning',
          category: 'reputation',
          title: `${name}'s rating is ${(mine.avg_rating ?? 0).toFixed(1)}★`,
          body: `Respond to feedback and gather stronger proof to recover your reputation.`,
          action: { label: 'Open reviews', tab: 'reviews' },
        });
      }

      // Verification.
      if (!mine.verified) {
        insights.push({
          id: `ver-${mine.id}`,
          severity: 'warning',
          category: 'verification',
          title: `${name} is not verified yet`,
          body: `Verified providers win more trust and rank higher. Submit evidence to earn your badge.`,
          action: { label: 'Get verified', tab: 'verify' },
        });
      }
    }
  } else {
    // ---- Planner-centric signals ----
    if (build.longLeadAtRisk.length > 0) {
      insights.push({
        id: 'plan-longlead',
        severity: 'warning',
        category: 'supply',
        title: `Long-lead supply is tight: ${build.longLeadAtRisk.join(', ')}`,
        body: `These disciplines carry long delivery times and have few providers. Engage early to protect your programme.`,
        action: { label: 'See intelligence', tab: 'intel' },
      });
    }
    if (build.unsupplied.length > 0) {
      insights.push({
        id: 'plan-unsupplied',
        severity: 'warning',
        category: 'supply',
        title: `${build.unsupplied.length} build role${build.unsupplied.length === 1 ? '' : 's'} have no provider`,
        body: `Unsupplied: ${build.unsupplied.slice(0, 4).join(', ')}. Consider cross-region partners.`,
        action: { label: 'Find partners', tab: 'find' },
      });
    }
    insights.push({
      id: 'plan-readiness',
      severity: 'info',
      category: 'market',
      title: `Build supply readiness is ${build.readinessScore}%`,
      body: `${build.filledRoles}/${build.totalRoles} core roles are covered. Procurement complexity: ${build.procurementComplexity}.`,
      action: { label: 'Plan & cost', tab: 'plan' },
    });
  }

  // ---- Shared market snapshot for everyone ----
  const newProviders = providers.filter((p) => daysAgo(p.created_at) <= 7).length;
  if (newProviders > 0) {
    insights.push({
      id: 'mkt-new',
      severity: 'info',
      category: 'market',
      title: `${newProviders} new provider${newProviders === 1 ? '' : 's'} joined this week`,
      body: `Fresh capability is entering the marketplace. Explore who's new in your region.`,
      action: { label: 'Find partners', tab: 'find' },
    });
  }
  if (market.scarceSkills.length > 0) {
    insights.push({
      id: 'mkt-scarce',
      severity: 'opportunity',
      category: 'supply',
      title: `${market.scarceSkills.length} scarce skill${market.scarceSkills.length === 1 ? '' : 's'} in the market`,
      body: `Thin supply (1–2 providers): ${market.scarceSkills.slice(0, 4).map((s) => s.capability).join(', ')}. ${persona === 'provider' ? 'A whitespace opportunity if you have these.' : 'Engage these specialists early.'}`,
      action: { label: 'Capability map', tab: 'capmap' },
    });
  }
  insights.push({
    id: 'mkt-state',
    severity: 'info',
    category: 'market',
    title: `State of the market: ${market.totalProviders} providers, ${market.verifiedShare}% verified`,
    body: `Emerging suppliers make up ${market.emergingShare}% of the ecosystem. Top region: ${market.regionStrength[0]?.continent ?? '—'} (${market.regionStrength[0]?.providerCount ?? 0}).`,
    action: { label: 'Intelligence layer', tab: 'intel' },
  });

  insights.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return { persona, insights, myProviderCount: myProviders.length };
}

// ============================================================
// Shipping & logistics marketplace
// ============================================================

// Incoterms 2020 with plain-language meaning for who carries risk/cost.
export const INCOTERMS = [
  { value: 'EXW', label: 'EXW — Ex Works', desc: 'Buyer collects at seller premises; buyer bears everything after.' },
  { value: 'FCA', label: 'FCA — Free Carrier', desc: 'Seller delivers to carrier named by buyer.' },
  { value: 'FAS', label: 'FAS — Free Alongside Ship', desc: 'Seller delivers alongside the vessel at origin port.' },
  { value: 'FOB', label: 'FOB — Free On Board', desc: 'Seller loads goods on vessel; risk passes on board.' },
  { value: 'CFR', label: 'CFR — Cost & Freight', desc: 'Seller pays freight to destination port; risk passes at origin.' },
  { value: 'CIF', label: 'CIF — Cost, Insurance & Freight', desc: 'CFR plus seller buys marine insurance.' },
  { value: 'CPT', label: 'CPT — Carriage Paid To', desc: 'Seller pays carriage to named place; risk passes at first carrier.' },
  { value: 'CIP', label: 'CIP — Carriage & Insurance Paid To', desc: 'CPT plus seller buys insurance.' },
  { value: 'DAP', label: 'DAP — Delivered At Place', desc: 'Seller delivers ready for unloading at destination.' },
  { value: 'DPU', label: 'DPU — Delivered At Place Unloaded', desc: 'Seller delivers and unloads at destination.' },
  { value: 'DDP', label: 'DDP — Delivered Duty Paid', desc: 'Seller bears everything incl. import duties.' },
] as const;
export type Incoterm = (typeof INCOTERMS)[number]['value'];

// Standard ISO container geometries (internal usable dimensions, metres).
export const CONTAINER_TYPES = [
  { value: '6m', label: "6 m (20' standard)", length: 5.9, width: 2.35, height: 2.39, maxPayloadKg: 28200 },
  { value: '12m', label: "12 m (40' standard)", length: 12.03, width: 2.35, height: 2.39, maxPayloadKg: 26700 },
  { value: '12m-hc', label: "12 m High Cube (40' HC)", length: 12.03, width: 2.35, height: 2.69, maxPayloadKg: 26600 },
] as const;
export type ContainerType = (typeof CONTAINER_TYPES)[number];

export function getContainer(value: string): ContainerType {
  return CONTAINER_TYPES.find((c) => c.value === value) ?? CONTAINER_TYPES[0];
}
export function containerVolume(value: string): number {
  const c = getContainer(value);
  return +(c.length * c.width * c.height).toFixed(2);
}

export const SHIPPING_PRICING_MODES = [
  { value: 'bid', label: 'Open for bids (bid war)', desc: 'Logistics agents compete; you pick the winning quote.' },
  { value: 'listed', label: 'List my target price', desc: 'Show a fixed price agents can accept as-is.' },
] as const;

export const SHIPPING_DESIGN_MODES = [
  { value: 'rough', label: 'Rough estimate', desc: 'Just pick a container size for a ballpark price.' },
  { value: 'detailed', label: 'Detailed design', desc: 'Enter real weights & dimensions; container fills live and HS codes auto-pull.' },
] as const;

// A single cargo line inside a shipment.
export interface CargoLine {
  id: string;
  name: string;
  qty: number;
  lengthM: number;
  widthM: number;
  heightM: number;
  weightKg: number; // per unit
  category?: string;
  hsCode?: string;
}

export function cargoVolume(line: CargoLine): number {
  return +(line.lengthM * line.widthM * line.heightM * line.qty).toFixed(3);
}
export function cargoWeight(line: CargoLine): number {
  return +(line.weightKg * line.qty).toFixed(1);
}

// HS (Harmonised System) codes auto-mapped from data-centre equipment keywords.
// Detailed-design shipments auto-pull these so customs paperwork is pre-filled.
export const HS_CODE_MAP: { keywords: string[]; hsCode: string; description: string }[] = [
  { keywords: ['ups', 'battery', 'batteries', 'rectifier', 'inverter'], hsCode: '8504.40', description: 'Static converters (UPS / rectifiers)' },
  { keywords: ['generator', 'genset', 'alternator'], hsCode: '8502.13', description: 'Generating sets, diesel, >375 kVA' },
  { keywords: ['switchgear', 'switchboard', 'lv panel', 'mv panel', 'distribution board'], hsCode: '8537.20', description: 'Boards/panels for electric control ≥1000 V' },
  { keywords: ['busbar', 'busway', 'bus duct'], hsCode: '8535.90', description: 'Electrical apparatus for switching (busbar)' },
  { keywords: ['transformer'], hsCode: '8504.23', description: 'Liquid dielectric transformers >10,000 kVA' },
  { keywords: ['crac', 'crah', 'air handler', 'air conditioning', 'hvac'], hsCode: '8415.82', description: 'Air-conditioning machines with refrigeration' },
  { keywords: ['chiller'], hsCode: '8418.69', description: 'Refrigerating/chilling equipment' },
  { keywords: ['immersion', 'liquid cooling', 'coolant', 'cdu'], hsCode: '8419.50', description: 'Heat exchange units (liquid cooling)' },
  { keywords: ['rack', 'enclosure', 'cabinet'], hsCode: '9403.20', description: 'Other metal furniture (racks/enclosures)' },
  { keywords: ['cable', 'fibre', 'fiber', 'patch', 'copper cabling'], hsCode: '8544.70', description: 'Optical fibre cables / insulated cable' },
  { keywords: ['fire', 'suppression', 'fm200', 'novec', 'detection'], hsCode: '8424.10', description: 'Fire extinguishers / suppression' },
  { keywords: ['cctv', 'camera', 'access control', 'security'], hsCode: '8525.80', description: 'Television cameras / security devices' },
  { keywords: ['bms', 'dcim', 'controller', 'plc', 'sensor', 'metering', 'monitoring'], hsCode: '9032.89', description: 'Automatic control instruments' },
  { keywords: ['pdu', 'power strip', 'socket'], hsCode: '8536.69', description: 'Plugs and sockets (PDU)' },
  { keywords: ['server', 'compute', 'storage array', 'network switch', 'router'], hsCode: '8471.50', description: 'Automatic data-processing machines' },
  { keywords: ['raised floor', 'flooring', 'containment', 'steel', 'civil'], hsCode: '7308.90', description: 'Structures of iron or steel' },
];

// Best-match HS code lookup from a cargo line name + category.
export function lookupHsCode(text: string): { hsCode: string; description: string } | null {
  const hay = (text || '').toLowerCase();
  for (const entry of HS_CODE_MAP) {
    if (entry.keywords.some((k) => hay.includes(k))) {
      return { hsCode: entry.hsCode, description: entry.description };
    }
  }
  return null;
}

export const SHIPPING_CURRENCIES = EQUIPMENT_CURRENCIES;
