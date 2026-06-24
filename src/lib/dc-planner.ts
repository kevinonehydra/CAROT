// Pure, unit-testable logic for the data center cost & readiness planner.

export type CoolingType = 'air' | 'inrow' | 'reardoor' | 'liquid';
export type BuildType = 'new' | 'retrofit';

export const COOLING_OPTIONS: { value: CoolingType; label: string; desc: string; multiplier: number }[] = [
  { value: 'air', label: 'Air (CRAC / CRAH)', desc: 'Traditional perimeter cooling — lowest cost', multiplier: 1.0 },
  { value: 'inrow', label: 'In-row cooling', desc: 'Close-coupled, better for higher density', multiplier: 1.1 },
  { value: 'reardoor', label: 'Rear-door heat exchangers', desc: 'High density, water-assisted', multiplier: 1.2 },
  { value: 'liquid', label: 'Liquid / Immersion', desc: 'Highest density (AI/HPC) — most expensive', multiplier: 1.35 },
];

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
