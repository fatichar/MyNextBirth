import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingGoat: ContentLifeProfile = {
  slug: "existing-goat",
  speciesSlug: "goat",
  earthType: "EXISTING",
  active: false,
  title: "Goat in a production system",
  summary:
    "You are a goat kept for milk, meat, or fibre in commercial or smallholder systems.",
  sex: "mixed",
  industryOrUse: "mixed-production",
  weight: 25,
  relevanceTags: ["diet.dairy", "diet.meat"],
  stages: stagesForFarmed("goat", "goat production", {
    growth: `You may browse yards and scrub or live in dairy goat barns with milking stands and ear tags. Curiosity and climbing meet fences and tethers. Kids are often removed early in dairy herds, echoing cattle dairy logic at smaller scale.

Illustration cue: dairy goats at a milking stand; warm earth tones; fencing always present.`,
  }),
};
