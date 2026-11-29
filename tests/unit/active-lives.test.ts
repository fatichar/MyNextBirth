import { describe, expect, it } from "vitest";
import { lifeProfiles } from "@/content/life-profiles";
import { consumptionWeights, isProfileActive } from "@/lib/content-registry";
import { SURVEY_PRODUCT_IDS } from "@/content/products";

const ACTIVE_EXISTING = ["existing-broiler-chicken"];
/** Scripted lives kept for later, used to test weighting. */
const FOOD_LIVES = ["existing-broiler-chicken", "existing-dairy-cow", "existing-farmed-fish", "existing-lamb"];

describe("active lives", () => {
  it("only the chicken life is active on Existing Earth", () => {
    const active = lifeProfiles
      .filter((p) => p.earthType === "EXISTING" && isProfileActive(p.slug))
      .map((p) => p.slug)
      .sort();
    expect(active).toEqual(ACTIVE_EXISTING);
  });

  it("Vegan Earth lives stay active", () => {
    const vegan = lifeProfiles.filter((p) => p.earthType === "VEGAN");
    expect(vegan.length).toBeGreaterThan(0);
    expect(vegan.every((p) => isProfileActive(p.slug))).toBe(true);
  });

  it("survey asks only about chicken", () => {
    expect(SURVEY_PRODUCT_IDS).toEqual(["chicken"]);
  });
});

describe("consumptionWeights", () => {
  it("weights each active life by servings of its products", () => {
    const w = consumptionWeights(FOOD_LIVES, { dairy: 11, chicken: 2 })!;
    expect(w.get("existing-dairy-cow")).toBe(11);
    expect(w.get("existing-broiler-chicken")).toBe(2);
    expect(w.has("existing-lamb")).toBe(false);
    expect(w.has("existing-farmed-fish")).toBe(false);
  });

  it("maps mutton to the lamb life and fish to farmed fish", () => {
    const w = consumptionWeights(FOOD_LIVES, { lamb: 3, fish: 1 })!;
    expect([...w.keys()].sort()).toEqual(["existing-farmed-fish", "existing-lamb"]);
  });

  it("returns null when nothing is eaten", () => {
    expect(consumptionWeights(FOOD_LIVES, { dairy: 0 })).toBeNull();
    expect(consumptionWeights(FOOD_LIVES, null)).toBeNull();
  });
});
