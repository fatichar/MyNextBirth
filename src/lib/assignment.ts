import type { EarthType, LifeProfile } from "@prisma/client";
import {
  filterProfilesByLifestyle,
  type TaggedProfile,
} from "./lifestyle";

export type AssignableProfile = Pick<
  LifeProfile,
  "id" | "slug" | "weight" | "enabled" | "earthType"
> & {
  relevanceTags?: string[];
  isFallback?: boolean;
};

export type Rng = () => number;

/**
 * Mulberry32 — small seeded PRNG for deterministic tests.
 * Returns values in [0, 1).
 */
export function createSeededRng(seed: number): Rng {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a string seed to a 32-bit integer */
export function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Weighted random selection among eligible profiles.
 * Optionally filter Existing Earth profiles by lifestyle-derived tags.
 */
export function assignLifeProfile(
  profiles: AssignableProfile[],
  earthType: EarthType,
  rng: Rng = Math.random,
  activeTags: Set<string> | null = null
): AssignableProfile {
  const tagged: TaggedProfile[] = profiles.map((p) => ({
    id: p.id,
    slug: p.slug,
    weight: p.weight,
    enabled: p.enabled,
    earthType: p.earthType,
    relevanceTags: p.relevanceTags ?? [],
    isFallback: p.isFallback ?? false,
  }));

  const eligible = filterProfilesByLifestyle(tagged, earthType, activeTags);

  if (eligible.length === 0) {
    throw new Error(`No enabled life profiles for earth type ${earthType}`);
  }

  const totalWeight = eligible.reduce((sum, p) => sum + p.weight, 0);
  let roll = rng() * totalWeight;

  for (const profile of eligible) {
    roll -= profile.weight;
    if (roll < 0) {
      return profiles.find((p) => p.id === profile.id) ?? profile;
    }
  }

  const last = eligible[eligible.length - 1]!;
  return profiles.find((p) => p.id === last.id) ?? last;
}

/**
 * Build production or test RNG.
 * In production, use Math.random unless ASSIGNMENT_SEED is set (tests only).
 */
export function getAssignmentRng(seed?: string | null): Rng {
  if (seed && seed.length > 0) {
    return createSeededRng(hashSeed(seed));
  }
  return Math.random;
}
