import { describe, expect, it } from "vitest";
import { lifeProfiles } from "@/content/life-profiles";
import { productsForProfile } from "@/lib/content-registry";
import { stripIllustrationCues } from "@/lib/content-types";
import { pickOrder } from "@/content/game";
import { dairyCowInteractions } from "@/content/interactions/dairy-cow";
import { pigInteractions } from "@/content/interactions/pig";
import { broilerInteractions } from "@/content/interactions/broiler-chicken";
import { layingHenInteractions } from "@/content/interactions/laying-hen";
import { farmedFishInteractions } from "@/content/interactions/farmed-fish";
import { CONTENT_VARIANTS, pickVariant } from "@/content/experiments";
import { createSeededRng } from "@/lib/assignment";
import { PRODUCT_IDS } from "@/content/products";

const interactionSets = {
  "existing-dairy-cow": dairyCowInteractions,
  "existing-pig-meat": pigInteractions,
  "existing-broiler-chicken": broilerInteractions,
  "existing-laying-hen": layingHenInteractions,
  "existing-farmed-fish": farmedFishInteractions,
};

describe("content", () => {
  it("has unique profile slugs and stage slugs", () => {
    const slugs = lifeProfiles.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of lifeProfiles) {
      const s = p.stages.map((x) => x.slug);
      expect(new Set(s).size, p.slug).toBe(s.length);
    }
  });

  it("attaches every interaction to an existing stage", () => {
    for (const [slug, set] of Object.entries(interactionSets)) {
      const profile = lifeProfiles.find((p) => p.slug === slug)!;
      for (const stageSlug of Object.keys(set)) {
        const stage = profile.stages.find((s) => s.slug === stageSlug);
        expect(stage, `${slug}::${stageSlug}`).toBeDefined();
        expect(stage!.escape ?? stage!.encounter).toBeDefined();
      }
    }
  });

  it("escape moments always have at least two actions", () => {
    for (const p of lifeProfiles)
      for (const s of p.stages)
        if (s.escape) expect(s.escape.actions.length, `${p.slug}::${s.slug}`).toBeGreaterThanOrEqual(2);
  });

  it("only uses known products", () => {
    for (const p of lifeProfiles)
      for (const id of productsForProfile(p)) expect(PRODUCT_IDS).toContain(id);
  });

  it("links food-industry animals to products", () => {
    const pig = lifeProfiles.find((p) => p.slug === "existing-pig-meat")!;
    expect(productsForProfile(pig)).toEqual(["pork"]);
    const lamb = lifeProfiles.find((p) => p.slug === "existing-lamb")!;
    expect(productsForProfile(lamb)).toContain("lamb");
    const wild = lifeProfiles.find((p) => p.slug === "vegan-wild-deer")!;
    expect(productsForProfile(wild)).toEqual([]);
  });

  it("strips illustration cues from narrative", () => {
    const text = "You are born.\n\nIllustration cue: a barn.";
    expect(stripIllustrationCues(text)).toBe("You are born.");
    for (const p of lifeProfiles)
      for (const s of p.stages) expect(stripIllustrationCues(s.description)).not.toMatch(/Illustration cue/i);
  });
});

describe("encounter order", () => {
  const enc = dairyCowInteractions["end-of-life"]!.encounter!;
  it("uses the profile product the viewer eats most", () => {
    expect(pickOrder(enc.consumer, ["dairy", "beef"], { dairy: 2, beef: 5 })).toBe("a cheeseburger");
    expect(pickOrder(enc.consumer, ["dairy", "beef"], { dairy: 9, beef: 5 })).toContain("milkshake");
  });
  it("falls back to the default order", () => {
    expect(pickOrder(enc.consumer, ["dairy"], { chicken: 4 })).toBe(enc.consumer.defaultOrder);
    expect(pickOrder(enc.consumer, ["dairy"], null)).toBe(enc.consumer.defaultOrder);
  });
});

describe("content variants", () => {
  it("assigns roughly by weight", () => {
    const rng = createSeededRng(42);
    const counts: Record<string, number> = {};
    for (let i = 0; i < 2000; i++) {
      const v = pickVariant(rng).id;
      counts[v] = (counts[v] ?? 0) + 1;
    }
    for (const v of CONTENT_VARIANTS) {
      if (v.weight > 0) expect(counts[v.id]).toBeGreaterThan(800);
    }
  });
});
