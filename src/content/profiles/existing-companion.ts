import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingCompanion: ContentLifeProfile = {
  slug: "existing-companion",
  speciesSlug: "companion-animal",
  earthType: "EXISTING",
  active: false,
  title: "Companion animal",
  summary:
    "You live with humans as a companion — outcomes range from deep care to neglect and shelters.",
  sex: "mixed",
  industryOrUse: "companion",
  weight: 35,
  relevanceTags: ["companion.pet"],
  stages: [
    {
      slug: "origin",
      title: "Origin",
      sortOrder: 0,
      description: `You might be born on a kitchen floor, in a shelter corridor, or in a commercial breeding facility with stacked cages and little socialisation. Puppies and kittens become products in shop windows or online listings. Early weeks wire your fear and trust for life.

Illustration cue: split mood — warm home whelping box versus shelter fluorescent hall.`,
      textOnlyVersion: `Origins range from homes and shelters to commercial breeders.`,
      media: scene("Companion animal origin"),
      sources: [],
    },
    {
      slug: "life-with-humans",
      title: "Life with humans",
      sortOrder: 1,
      description: `In the best homes you receive food, veterinary care, play, and rest. In others you are chained outside, locked in a bathroom, or left alone for most of your waking life. Same species, opposite rooms. You cannot switch households by choice. Training methods range from patience to punishment.

Illustration cue: split panel — soft sofa bed versus chain in a bare yard.`,
      textOnlyVersion: `Quality of life depends entirely on human caretakers.`,
      media: scene("Companion animal life with humans"),
      sources: [],
    },
    {
      slug: "end-of-life",
      title: "End of life",
      sortOrder: 2,
      description: `Illness, age, cost, or “behaviour” can end in a veterinary clinic with kind hands — or in abandonment. Euthanasia can be a mercy or a convenience. You rarely write the last chapter.

Illustration cue: quiet clinic room; soft light; respectful stillness.`,
      textOnlyVersion: `End of life is usually decided by humans.`,
      media: scene("Companion animal end of life atmosphere"),
      sources: [],
    },
  ],
};
