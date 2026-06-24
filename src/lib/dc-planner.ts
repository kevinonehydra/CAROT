// Pure, unit-testable logic for the data center cost & readiness planner.

export type CoolingType = 'dx' | 'onchip' | 'liquid' | 'chilled';
export type BuildType = 'new' | 'retrofit';

export interface CoolingOption {
  value: CoolingType;
  label: string;
  desc: string;
  multiplier: number;
  pue: string;
  capex: string;
  opex: string;
  bestFor: string;
}

export const COOLING_OPTIONS: CoolingOption[] = [
  {
    value: 'dx',
    label: 'Direct expansion (DX / CRAC)',
    desc: 'Air-cooled refrigerant. Lowest CAPEX, simplest to deploy.',
    multiplier: 1.0,
    pue: '~1.5 – 1.8',
    capex: 'Low',
    opex: 'Higher (energy-hungry at scale)',
    bestFor: 'Sub-1 MW IT loads, edge & enterprise rooms',
  },
  {
    value: 'chilled',
    label: 'Chilled water',
    desc: 'Central chillers + CRAHs. CAPEX-heavy, but the lowest PUE and OPEX once the IT load is large enough.',
    multiplier: 1.25,
    pue: '~1.2 – 1.4',
    capex: 'High (chillers, pumps, pipework)',
    opex: 'Lowest at scale',
    bestFor: 'Above 1 MW IT, where the efficiency gain pays back the CAPEX',
  },
  {
    value: 'onchip',
    label: 'Direct-to-chip (on-chip liquid)',
    desc: 'Coolant plates on the CPUs/GPUs, usually with a chilled-water loop. For dense AI/HPC.',
    multiplier: 1.3,
    pue: '~1.1 – 1.3',
    capex: 'High',
    opex: 'Low for high-density AI/HPC',
    bestFor: 'High-density AI/HPC racks (30 kW+)',
  },
  {
    value: 'liquid',
    label: 'Liquid / immersion',
    desc: 'Servers submerged in dielectric fluid. Highest density, highest CAPEX.',
    multiplier: 1.35,
    pue: '~1.03 – 1.1',
    capex: 'Highest',
    opex: 'Lowest per kW at extreme density',
    bestFor: 'Extreme-density AI/HPC, space-constrained sites',
  },
];

// Plain-language guidance tying cooling choice to IT load — so operators going
// to tender understand the trade-off before they brief a turnkey builder.
export function coolingAdvice(cooling: CoolingType, mw: number): { tone: 'good' | 'warn' | 'info'; message: string } {
  if (mw <= 0) {
    return { tone: 'info', message: 'Enter your IT load to see whether this cooling choice is justified at your scale.' };
  }
  if (cooling === 'chilled' && mw < 1) {
    return {
      tone: 'warn',
      message: `At ${mw.toFixed(2)} MW the IT load doesn't yet justify chilled water. Below 1 MW, DX is usually more cost-effective — the chiller CAPEX rarely pays back at this scale.`,
    };
  }
  if (cooling === 'dx' && mw >= 1) {
    return {
      tone: 'info',
      message: `At ${mw.toFixed(2)} MW, chilled water becomes worth evaluating: higher CAPEX, but a meaningfully lower PUE and OPEX over the facility's life.`,
    };
  }
  if (cooling === 'dx' && mw < 1) {
    return { tone: 'good', message: 'DX is well-suited to sub-1 MW loads — low CAPEX and quick to deploy.' };
  }
  if (cooling === 'chilled' && mw >= 1) {
    return { tone: 'good', message: 'Above 1 MW, chilled water unlocks its real benefit: lower PUE drives lower OPEX over time.' };
  }
  if ((cooling === 'onchip' || cooling === 'liquid') && mw < 0.5) {
    return { tone: 'info', message: 'On-chip / immersion shines with dense AI/HPC. At small loads, confirm your rack density really needs it.' };
  }
  return { tone: 'good', message: 'Good fit for high-density AI/HPC — expect the lowest PUE of any option.' };
}


export const BUILD_OPTIONS: { value: BuildType; label: string; desc: string }[] = [
  { value: 'new', label: 'New build', desc: 'Ground-up: structure down to the nuts and bolts' },
  { value: 'retrofit', label: 'Retrofit', desc: 'Fit out an existing shell — cheaper' },
];

// Benchmark: $10M–$15M to build a 1 MW data center (new build, basic spec).
const BASE_MIN_PER_MW = 10_000_000;
const BASE_MAX_PER_MW = 15_000_000;
// Retrofit is cheaper than a ground-up build.
const RETROFIT_MIN_FACTOR = 0.55;
const RETROFIT_MAX_FACTOR = 0.7;

export interface PlannerInput {
  kwPerRack?: number;
  rackCount?: number;
  totalItLoadKw?: number; // if provided, takes precedence over racks
  cooling: CoolingType;
  build: BuildType;
}

export interface CostEstimate {
  totalItLoadKw: number;
  totalItLoadMw: number;
  rackCount?: number;
  capexMin: number;
  capexMax: number;
}

export function resolveItLoadKw(input: PlannerInput): number {
  if (input.totalItLoadKw && input.totalItLoadKw > 0) return input.totalItLoadKw;
  if (input.kwPerRack && input.rackCount) return input.kwPerRack * input.rackCount;
  return 0;
}

export function estimateCost(input: PlannerInput): CostEstimate {
  const totalItLoadKw = resolveItLoadKw(input);
  const mw = totalItLoadKw / 1000;
  const cooling = COOLING_OPTIONS.find((c) => c.value === input.cooling)?.multiplier ?? 1.0;

  let min = mw * BASE_MIN_PER_MW * cooling;
  let max = mw * BASE_MAX_PER_MW * cooling;

  if (input.build === 'retrofit') {
    min *= RETROFIT_MIN_FACTOR;
    max *= RETROFIT_MAX_FACTOR;
  }

  return {
    totalItLoadKw,
    totalItLoadMw: mw,
    rackCount: input.rackCount,
    capexMin: Math.round(min),
    capexMax: Math.round(max),
  };
}

// ---- Readiness ----

export interface ReadinessItem {
  key: string;
  label: string;
  weight: number;
}

export const READINESS_ITEMS: ReadinessItem[] = [
  { key: 'land', label: 'Land / site secured', weight: 18 },
  { key: 'power', label: 'Power availability confirmed', weight: 22 },
  { key: 'fiber', label: 'Fiber / connectivity available', weight: 12 },
  { key: 'water', label: 'Water availability (if liquid cooling)', weight: 8 },
  { key: 'budget', label: 'Budget / financing in place', weight: 20 },
  { key: 'cooling', label: 'Cooling strategy decided', weight: 10 },
  { key: 'timeline', label: 'Target timeline defined', weight: 10 },
];

export function computeReadiness(checked: Record<string, boolean>): {
  score: number;
  missing: string[];
} {
  let score = 0;
  const missing: string[] = [];
  for (const item of READINESS_ITEMS) {
    if (checked[item.key]) score += item.weight;
    else missing.push(item.label);
  }
  return { score, missing };
}

export function formatUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}
