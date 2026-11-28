import { describe, expect, it } from "vitest";
import {
  deriveRelevanceTags,
  filterProfilesByLifestyle,
  dietFromConsumption,
  isLifestyleComplete,
  type LifestyleAnswers,
  type TaggedProfile,
} from "@/lib/lifestyle";
import { assignLifeProfile, createSeededRng } from "@/lib/assignment";

const dairyOnly: LifestyleAnswers = {
  diet: ["dairy"],
  materials: ["none"],
  entertainment: ["none"],
  animalTesting: ["none"],
  companionAnimals: ["none"],
};

const meatEater: LifestyleAnswers = {
  diet: ["dairy", "eggs", "chicken", "beef", "fish"],
  materials: ["leather"],
  entertainment: ["zoo"],
  animalTesting: ["cosmetics", "medicines"],
  companionAnimals: ["dog"],
};

const profiles: TaggedProfile[] = [
  {
    id: "1",
    slug: "existing-dairy-cow",
    weight: 80,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.dairy"],
    isFallback: false,
  },
  {
    id: "2",
    slug: "existing-broiler-chicken",
    weight: 200,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.meat"],
    isFallback: false,
  },
  {
    id: "3",
    slug: "existing-pig-meat",
    weight: 100,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.meat"],
    isFallback: false,
  },
  {
    id: "4",
    slug: "existing-farmed-fish",
    weight: 150,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.fish"],
    isFallback: false,
  },
  {
    id: "5",
    slug: "existing-human-slaughterhouse",
    weight: 40,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["labor.slaughter", "diet.meat"],
    isFallback: false,
  },
  {
    id: "6",
    slug: "existing-breeding-bull",
    weight: 35,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["diet.dairy", "diet.meat"],
    isFallback: false,
  },
  {
    id: "7",
    slug: "existing-zoo-animal",
    weight: 22,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["entertainment.zoo"],
    isFallback: false,
  },
  {
    id: "8",
    slug: "existing-wild",
    weight: 50,
    enabled: true,
    earthType: "EXISTING",
    relevanceTags: ["fallback.unlinked"],
    isFallback: true,
  },
  {
    id: "9",
    slug: "vegan-wild-deer",
    weight: 80,
    enabled: true,
    earthType: "VEGAN",
    relevanceTags: [],
    isFallback: false,
  },
];

describe("deriveRelevanceTags", () => {
  it("maps dairy-only selection without meat/fish/slaughter", () => {
    const tags = deriveRelevanceTags(dairyOnly);
    expect(tags.has("diet.dairy")).toBe(true);
    expect(tags.has("labor.dairy")).toBe(true);
    expect(tags.has("diet.meat")).toBe(false);
    expect(tags.has("diet.eggs")).toBe(false);
    expect(tags.has("diet.fish")).toBe(false);
    expect(tags.has("labor.slaughter")).toBe(false);
  });

  it("maps multi food and material selections", () => {
    const tags = deriveRelevanceTags(meatEater);
    expect(tags.has("diet.meat")).toBe(true);
    expect(tags.has("diet.fish")).toBe(true);
    expect(tags.has("material.leather")).toBe(true);
    expect(tags.has("entertainment.zoo")).toBe(true);
    expect(tags.has("use.animal_testing")).toBe(true);
    expect(tags.has("companion.pet")).toBe(true);
  });
});

describe("filterProfilesByLifestyle", () => {
  it("excludes chicken, pig, fish, slaughterhouse for dairy-only diet", () => {
    const tags = deriveRelevanceTags(dairyOnly);
    const eligible = filterProfilesByLifestyle(profiles, "EXISTING", tags);
    const slugs = eligible.map((p) => p.slug);
    expect(slugs).toContain("existing-dairy-cow");
    expect(slugs).toContain("existing-breeding-bull");
    expect(slugs).not.toContain("existing-broiler-chicken");
    expect(slugs).not.toContain("existing-pig-meat");
    expect(slugs).not.toContain("existing-farmed-fish");
    expect(slugs).not.toContain("existing-human-slaughterhouse");
    expect(slugs).not.toContain("existing-zoo-animal");
  });

  it("uses fallback when no tags match", () => {
    const none: LifestyleAnswers = {
      diet: ["none"],
      materials: ["none"],
      entertainment: ["none"],
      animalTesting: ["none"],
      companionAnimals: ["none"],
    };
    const tags = deriveRelevanceTags(none);
    const eligible = filterProfilesByLifestyle(profiles, "EXISTING", tags);
    expect(eligible.every((p) => p.isFallback)).toBe(true);
    expect(eligible.map((p) => p.slug)).toContain("existing-wild");
  });

  it("does not lifestyle-filter vegan earth", () => {
    const eligible = filterProfilesByLifestyle(profiles, "VEGAN", null);
    expect(eligible.map((p) => p.slug)).toEqual(["vegan-wild-deer"]);
  });
});

describe("assignLifeProfile with lifestyle", () => {
  it("never assigns meat animals to dairy-only answers", () => {
    const tags = deriveRelevanceTags(dairyOnly);
    const rng = createSeededRng(99);
    for (let i = 0; i < 100; i++) {
      const pick = assignLifeProfile(profiles, "EXISTING", rng, tags);
      expect(["existing-dairy-cow", "existing-breeding-bull"]).toContain(
        pick.slug
      );
    }
  });
});

describe("isLifestyleComplete", () => {
  it("requires food, age and all multi-select fields", () => {
    expect(isLifestyleComplete({ ...dairyOnly, ageBracket: "25-34" })).toBe(true);
    expect(isLifestyleComplete(dairyOnly)).toBe(false);
    expect(
      isLifestyleComplete({
        ...dairyOnly,
        ageBracket: "25-34",
        diet: [],
      })
    ).toBe(false);
  });
});

describe("consumption sliders", () => {
  it("derives diet values from servings", () => {
    expect(dietFromConsumption({ chicken: 3, shrimp: 1, dairy: 0 }).sort()).toEqual([
      "chicken",
      "fish",
    ]);
    expect(dietFromConsumption({ chicken: 0 })).toEqual(["none"]);
  });

  it("uses consumption over the legacy diet list for tags", () => {
    const tags = deriveRelevanceTags({
      ...dairyOnly,
      diet: ["dairy"],
      consumption: { eggs: 4 },
    });
    expect(tags.has("diet.eggs")).toBe(true);
    expect(tags.has("diet.dairy")).toBe(false);
  });

  it("treats all-zero servings as a plant-based diet", () => {
    const tags = deriveRelevanceTags({
      ...dairyOnly,
      consumption: { chicken: 0, dairy: 0 },
    });
    expect([...tags].some((t) => t.startsWith("diet."))).toBe(false);
  });
});
