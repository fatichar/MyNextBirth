/**
 * Pure impact maths shared by client (live sliders) and server (stored commitments).
 * Server always recomputes from servings; client numbers are never trusted.
 */
import {
  AGE_BRACKETS,
  ANIMAL_ORDER,
  LIFE_EXPECTANCY_YEARS,
  MIN_REMAINING_YEARS,
  PRODUCTS,
  PRODUCT_IDS,
  type AgeBracket,
  type AnimalKind,
  type ProductId,
} from "@/content/products";

/** Servings per week, by product. Missing = 0. */
export type Consumption = Partial<Record<ProductId, number>>;
export type AnimalCounts = Record<AnimalKind, number>;

const WEEKS_PER_YEAR = 52.18;

export function emptyAnimalCounts(): AnimalCounts {
  return Object.fromEntries(ANIMAL_ORDER.map((k) => [k, 0])) as AnimalCounts;
}

export function remainingYears(age: AgeBracket | null | undefined): number {
  const bracket = AGE_BRACKETS.find((a) => a.id === age) ?? AGE_BRACKETS[2]!;
  return Math.max(LIFE_EXPECTANCY_YEARS - bracket.midpoint, MIN_REMAINING_YEARS);
}

export function normaliseConsumption(c: Consumption | null | undefined): Record<ProductId, number> {
  const out = {} as Record<ProductId, number>;
  for (const id of PRODUCT_IDS) {
    const v = Number(c?.[id] ?? 0);
    out[id] = Number.isFinite(v) && v > 0 ? v : 0;
  }
  return out;
}

/** Animals affected over `years` at the given weekly consumption. */
export function animalsAffected(c: Consumption | null | undefined, years: number): AnimalCounts {
  const servings = normaliseConsumption(c);
  const counts = emptyAnimalCounts();
  for (const p of PRODUCTS) {
    const lifetimeServings = servings[p.id] * WEEKS_PER_YEAR * years;
    for (const y of p.yields) counts[y.animal] += lifetimeServings * y.perServing;
  }
  return counts;
}

export function totalAnimals(counts: AnimalCounts): number {
  return ANIMAL_ORDER.reduce((sum, k) => sum + counts[k], 0);
}

/** Animals a single product accounts for over `years`. */
export function animalsForProduct(product: ProductId, servingsPerWeek: number, years: number): AnimalCounts {
  return animalsAffected({ [product]: servingsPerWeek }, years);
}

export type ImpactSummary = {
  years: number;
  before: AnimalCounts;
  after: AnimalCounts;
  totalBefore: number;
  totalAfter: number;
  /** Positive = animals released (fewer affected). Negative = more affected. */
  released: number;
};

export function summariseImpact(
  initial: Consumption | null | undefined,
  committed: Consumption | null | undefined,
  age: AgeBracket | null | undefined
): ImpactSummary {
  const years = remainingYears(age);
  const before = animalsAffected(initial, years);
  const after = animalsAffected(committed, years);
  const totalBefore = totalAnimals(before);
  const totalAfter = totalAnimals(after);
  return { years, before, after, totalBefore, totalAfter, released: totalBefore - totalAfter };
}

const SCALES = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];

/** Smallest "nice" number of animals per icon that keeps a group within maxIcons. */
export function iconScale(count: number, maxIcons = 120): number {
  for (const s of SCALES) if (Math.ceil(count / s) <= maxIcons) return s;
  return SCALES[SCALES.length - 1]!;
}

/** Icons to draw for a group. Any non-trivial amount shows at least one icon. */
export function iconCount(count: number, scale: number): number {
  if (count < 0.01) return 0;
  return Math.max(1, Math.ceil(count / scale - 1e-9));
}

/** Display rounding: whole animals above 10, one decimal below. */
export function formatAnimals(n: number): string {
  if (n >= 10) return Math.round(n).toLocaleString("en");
  if (n >= 1) return (Math.round(n * 10) / 10).toLocaleString("en");
  if (n <= 0) return "0";
  return n < 0.1 ? "<0.1" : (Math.round(n * 10) / 10).toString();
}

/** Products the viewer has reduced, with the size of the reduction. */
export function reductions(
  initial: Consumption | null | undefined,
  committed: Consumption | null | undefined
): { product: ProductId; from: number; to: number }[] {
  const a = normaliseConsumption(initial);
  const b = normaliseConsumption(committed);
  return PRODUCT_IDS.filter((id) => b[id] < a[id]).map((id) => ({
    product: id,
    from: a[id],
    to: b[id],
  }));
}
