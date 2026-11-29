import { describe, expect, it } from "vitest";
import { lifeProfiles } from "@/content/life-profiles";
import { GAME_LIVES, pickOrder } from "@/content/game";
import { isProfileActive } from "@/lib/content-registry";

describe("game scripts", () => {
  it("every active Existing Earth life has a game script", () => {
    const scripted = new Set(GAME_LIVES.map((g) => g.slug));
    for (const p of lifeProfiles.filter((p) => p.earthType === "EXISTING" && isProfileActive(p.slug))) {
      expect(scripted.has(p.slug), p.slug).toBe(true);
    }
  });

  it("scenes point at real stages so analytics keep working", () => {
    for (const g of GAME_LIVES) {
      const profile = lifeProfiles.find((p) => p.slug === g.slug)!;
      const slugs = new Set(profile.stages.map((s) => s.slug));
      for (const s of g.scenes) expect(slugs.has(s.stageSlug), `${g.slug}::${s.id}`).toBe(true);
    }
  });

  it("keeps the words few: at most three short lines a scene", () => {
    for (const g of GAME_LIVES) {
      for (const s of g.scenes) {
        expect(s.lines.length, `${g.slug}::${s.id}`).toBeLessThanOrEqual(3);
        for (const l of s.lines) expect(l.length, `${g.slug}::${s.id}: ${l}`).toBeLessThanOrEqual(110);
        if (s.actions) expect(s.actions.length, `${g.slug}::${s.id}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("encounters fill in the viewer's own food", () => {
    const enc = GAME_LIVES.find((g) => g.slug === "existing-dairy-cow")!.scenes.find((s) => s.encounter)!.encounter!;
    expect(pickOrder(enc.consumer, ["dairy", "beef"], { dairy: 9 })).toBe("a milkshake");
    expect(pickOrder(enc.consumer, ["dairy"], {})).toBe(enc.consumer.defaultOrder);
  });
});
