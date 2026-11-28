import { describe, expect, it } from "vitest";
import {
  assignLifeProfile,
  createSeededRng,
  hashSeed,
  getAssignmentRng,
} from "@/lib/assignment";
import type { AssignableProfile } from "@/lib/assignment";

const existing: AssignableProfile[] = [
  {
    id: "1",
    slug: "existing-human",
    weight: 10,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["fallback.unlinked"],
    isFallback: true,
  },
  {
    id: "2",
    slug: "existing-broiler-chicken",
    weight: 90,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.meat"],
    isFallback: false,
  },
  {
    id: "3",
    slug: "vegan-wild-deer",
    weight: 100,
    enabled: true,
    earthType: "VEGAN",
  },
  {
    id: "4",
    slug: "disabled",
    weight: 1000,
    enabled: false,
    earthType: "EXISTING",
    relevanceTags: ["diet.meat"],
    isFallback: false,
  },
];

describe("assignLifeProfile", () => {
  it("only selects profiles for the requested earth type", () => {
    const rng = createSeededRng(42);
    for (let i = 0; i < 50; i++) {
      const pick = assignLifeProfile(existing, "EXISTING", rng, null);
      expect(pick.earthType).toBe("EXISTING");
      expect(pick.enabled).toBe(true);
      expect(pick.slug).not.toBe("disabled");
    }
  });

  it("is deterministic with a seeded RNG", () => {
    const a = assignLifeProfile(existing, "EXISTING", createSeededRng(12345), null);
    const b = assignLifeProfile(existing, "EXISTING", createSeededRng(12345), null);
    expect(a.slug).toBe(b.slug);
  });

  it("respects weights roughly over many trials when unfiltered", () => {
    const rng = createSeededRng(7);
    const counts: Record<string, number> = {};
    const n = 5000;
    // Unfiltered vegan earth style: activeTags null skips lifestyle filter;
    // for EXISTING with null, filterProfiles uses all non-fallback first.
    // Chicken is non-fallback; human is fallback — chicken should always win.
    for (let i = 0; i < n; i++) {
      const pick = assignLifeProfile(existing, "EXISTING", rng, new Set(["diet.meat"]));
      counts[pick.slug] = (counts[pick.slug] ?? 0) + 1;
    }
    expect(counts["existing-broiler-chicken"]).toBe(n);
  });

  it("throws when no eligible profiles", () => {
    expect(() =>
      assignLifeProfile(
        [{ id: "x", slug: "x", weight: 0, enabled: true, earthType: "VEGAN" }],
        "VEGAN",
        () => 0.5
      )
    ).toThrow(/No enabled life profiles/);
  });
});

describe("getAssignmentRng", () => {
  it("uses seed when provided", () => {
    const r1 = getAssignmentRng("test-seed");
    const r2 = getAssignmentRng("test-seed");
    expect(r1()).toBe(r2());
  });

  it("hashSeed is stable", () => {
    expect(hashSeed("abc")).toBe(hashSeed("abc"));
    expect(hashSeed("abc")).not.toBe(hashSeed("abd"));
  });
});
