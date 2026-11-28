/**
 * Lifestyle questionnaire + relevance-tag matching for Existing Earth assignment.
 *
 * Internal only: do not surface the filtering purpose in the public UI.
 * Profiles are eligible when relevanceTags intersect derived active tags.
 * isFallback profiles are used only when no match remains.
 */

export const RELEVANCE_TAGS = [
  "diet.meat",
  "diet.dairy",
  "diet.eggs",
  "diet.fish",
  "material.leather",
  "material.fur",
  "material.silk",
  "material.wool",
  "entertainment.zoo",
  "entertainment.racing",
  "entertainment.aquarium",
  "use.animal_testing",
  "labor.slaughter",
  "labor.butcher",
  "labor.leather",
  "labor.dairy",
  "labor.poultry",
  "labor.fishing",
  "labor.fur",
  "labor.lab",
  "companion.pet",
  "fallback.unlinked",
] as const;

export type RelevanceTag = (typeof RELEVANCE_TAGS)[number];

/** All questionnaire fields are multi-select lists (including exclusive "none"). */
export type LifestyleAnswers = {
  diet: string[];
  materials: string[];
  entertainment: string[];
  animalTesting: string[];
  companionAnimals: string[];
};

export type LifestyleQuestionId = keyof LifestyleAnswers;

export type LifestyleQuestion = {
  id: LifestyleQuestionId;
  prompt: string;
  help?: string;
  options: { value: string; label: string }[];
};

/** Public MCQs — neutral wording; never explain assignment filtering. */
export const LIFESTYLE_QUESTIONS: LifestyleQuestion[] = [
  {
    id: "diet",
    prompt: "Which of these do you sometimes eat?",
    help: "Select all that apply.",
    options: [
      { value: "dairy", label: "Dairy (milk, cheese, yoghurt, butter, etc.)" },
      { value: "eggs", label: "Eggs" },
      { value: "chicken", label: "Chicken" },
      { value: "beef", label: "Beef" },
      { value: "pork", label: "Pork" },
      { value: "lamb", label: "Lamb or mutton" },
      { value: "fish", label: "Fish or seafood" },
      { value: "none", label: "None of these" },
    ],
  },
  {
    id: "materials",
    prompt: "Which of these do you sometimes buy or wear?",
    help: "Select all that apply.",
    options: [
      { value: "leather", label: "Leather (shoes, bags, belts, furniture, etc.)" },
      { value: "wool", label: "Wool" },
      { value: "silk", label: "Silk" },
      { value: "fur", label: "Fur (including trim or fashion fur)" },
      { value: "none", label: "None of these" },
    ],
  },
  {
    id: "entertainment",
    prompt: "Which of these do you sometimes visit or attend?",
    help: "Select all that apply.",
    options: [
      { value: "zoo", label: "Zoos or wildlife parks" },
      { value: "aquarium", label: "Public aquariums" },
      { value: "racing", label: "Horse racing or similar equestrian events" },
      { value: "carriage", label: "Horse-drawn carriage rides" },
      { value: "none", label: "None of these" },
    ],
  },
  {
    id: "animalTesting",
    prompt: "Which of these do you sometimes buy or use?",
    help: "Select all that apply.",
    options: [
      {
        value: "cosmetics",
        label: "Cosmetics or personal care without checking for animal testing",
      },
      {
        value: "cleaners",
        label: "Household cleaners without checking for animal testing",
      },
      {
        value: "medicines",
        label: "Medicines or medical products (including those developed with animal research)",
      },
      { value: "none", label: "None of these / I actively avoid them" },
    ],
  },
  {
    id: "companionAnimals",
    prompt: "Which of these live with you at home?",
    help: "Select all that apply.",
    options: [
      { value: "aquarium", label: "Aquarium fish or other aquatic animals" },
      { value: "dog", label: "Dog(s)" },
      { value: "cat", label: "Cat(s)" },
      { value: "other_pet", label: "Other companion animals" },
      { value: "none", label: "None of these" },
    ],
  },
];

/**
 * Derive active relevance tags from lifestyle answers.
 */
export function deriveRelevanceTags(answers: LifestyleAnswers): Set<RelevanceTag> {
  const tags = new Set<RelevanceTag>();

  const diet = new Set(answers.diet ?? []);
  if (!diet.has("none") || diet.size > 1) {
    if (diet.has("dairy")) {
      tags.add("diet.dairy");
      tags.add("labor.dairy");
    }
    if (diet.has("eggs")) {
      tags.add("diet.eggs");
      tags.add("labor.poultry");
    }
    if (diet.has("chicken")) {
      tags.add("diet.meat");
      tags.add("labor.poultry");
      tags.add("labor.slaughter");
      tags.add("labor.butcher");
    }
    if (diet.has("beef") || diet.has("pork") || diet.has("lamb")) {
      tags.add("diet.meat");
      tags.add("labor.slaughter");
      tags.add("labor.butcher");
    }
    if (diet.has("fish")) {
      tags.add("diet.fish");
      tags.add("labor.fishing");
      tags.add("labor.slaughter");
    }
  }

  const materials = new Set(answers.materials ?? []);
  if (!materials.has("none") || materials.size > 1) {
    if (materials.has("leather")) {
      tags.add("material.leather");
      tags.add("labor.leather");
    }
    if (materials.has("wool")) tags.add("material.wool");
    if (materials.has("silk")) tags.add("material.silk");
    if (materials.has("fur")) {
      tags.add("material.fur");
      tags.add("labor.fur");
    }
  }

  const entertainment = new Set(answers.entertainment ?? []);
  if (!entertainment.has("none") || entertainment.size > 1) {
    if (entertainment.has("zoo")) tags.add("entertainment.zoo");
    if (entertainment.has("aquarium")) tags.add("entertainment.aquarium");
    if (entertainment.has("racing")) tags.add("entertainment.racing");
    if (entertainment.has("carriage")) {
      // Transport / working horse lives
      tags.add("entertainment.racing");
      tags.add("entertainment.zoo");
    }
  }

  const testing = new Set(answers.animalTesting ?? []);
  if (!testing.has("none") || testing.size > 1) {
    if (
      testing.has("cosmetics") ||
      testing.has("cleaners") ||
      testing.has("medicines")
    ) {
      tags.add("use.animal_testing");
      tags.add("labor.lab");
    }
  }

  const companions = new Set(answers.companionAnimals ?? []);
  if (!companions.has("none") || companions.size > 1) {
    if (companions.has("aquarium")) {
      tags.add("entertainment.aquarium");
      tags.add("companion.pet");
    }
    if (
      companions.has("dog") ||
      companions.has("cat") ||
      companions.has("other_pet")
    ) {
      tags.add("companion.pet");
    }
  }

  return tags;
}

export type TaggedProfile = {
  id: string;
  slug: string;
  weight: number;
  enabled: boolean;
  earthType: "EXISTING" | "VEGAN";
  relevanceTags: string[];
  isFallback: boolean;
};

/**
 * Filter profiles for lifestyle-aware assignment on Existing Earth.
 * Vegan Earth callers should pass activeTags=null to skip filtering.
 */
export function filterProfilesByLifestyle(
  profiles: TaggedProfile[],
  earthType: "EXISTING" | "VEGAN",
  activeTags: Set<string> | null
): TaggedProfile[] {
  const forEarth = profiles.filter(
    (p) => p.enabled && p.earthType === earthType && p.weight > 0
  );

  if (earthType === "VEGAN" || activeTags === null) {
    const primary = forEarth.filter((p) => !p.isFallback);
    return primary.length > 0 ? primary : forEarth;
  }

  const matched = forEarth.filter((p) => {
    if (p.isFallback) return false;
    if (!p.relevanceTags || p.relevanceTags.length === 0) return false;
    return p.relevanceTags.some((t) => activeTags.has(t));
  });

  if (matched.length > 0) return matched;

  const fallback = forEarth.filter((p) => p.isFallback);
  if (fallback.length > 0) return fallback;

  return forEarth;
}

export function emptyLifestyleAnswers(): LifestyleAnswers {
  return {
    diet: [],
    materials: [],
    entertainment: [],
    animalTesting: [],
    companionAnimals: [],
  };
}

export function isLifestyleComplete(answers: LifestyleAnswers): boolean {
  return (
    answers.diet.length > 0 &&
    answers.materials.length > 0 &&
    answers.entertainment.length > 0 &&
    answers.animalTesting.length > 0 &&
    answers.companionAnimals.length > 0
  );
}
