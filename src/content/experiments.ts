/**
 * A/B content variants. One is assigned per journey at start (server-side) and
 * stored on Journey.contentVariant, so the admin dashboard can compare what
 * actually changes behaviour.
 *
 * Set a weight to 0 to stop assigning a variant without losing its history.
 */
export type ContentVariant = {
  id: string;
  weight: number;
  /** Show the activist / consumer encounter scene. */
  encounter: boolean;
  /** Share message used on the commitment card. {n} = animals released. */
  shareText: string;
  description: string;
};

export const CONTENT_VARIANTS: ContentVariant[] = [
  {
    id: "v1-encounter",
    weight: 50,
    encounter: true,
    shareText:
      "I just opened the gate for {n} animals my plate would have needed in this life. What would your next birth be?",
    description: "Full experience: escape attempts + activist/consumer encounter.",
  },
  {
    id: "v1-no-encounter",
    weight: 50,
    encounter: false,
    shareText:
      "I just opened the gate for {n} animals my plate would have needed in this life. What would your next birth be?",
    description: "Control: escape attempts, no encounter scene.",
  },
];

export const DEFAULT_VARIANT_ID = CONTENT_VARIANTS[0]!.id;

export function getVariant(id: string | null | undefined): ContentVariant {
  return CONTENT_VARIANTS.find((v) => v.id === id) ?? CONTENT_VARIANTS[0]!;
}

export function pickVariant(rng: () => number = Math.random): ContentVariant {
  const active = CONTENT_VARIANTS.filter((v) => v.weight > 0);
  const pool = active.length ? active : CONTENT_VARIANTS;
  const total = pool.reduce((s, v) => s + v.weight, 0) || pool.length;
  let roll = rng() * total;
  for (const v of pool) {
    roll -= v.weight || 1;
    if (roll < 0) return v;
  }
  return pool[pool.length - 1]!;
}
