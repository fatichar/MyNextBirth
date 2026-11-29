import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingZooAnimal: ContentLifeProfile = {
  slug: "existing-zoo-animal",
  speciesSlug: "zoo-animal",
  earthType: "EXISTING",
  active: false,
  title: "Zoo animal",
  summary:
    "You live on public display — enclosure design, visitor hours, and institutional decisions shape every year.",
  sex: "mixed",
  industryOrUse: "zoo-display",
  geographicHint: "zoos and wildlife parks",
  weight: 22,
  relevanceTags: ["entertainment.zoo"],
  stages: [
    {
      slug: "origin",
      title: "Born or transferred into captivity",
      sortOrder: 0,
      description: `You may be born in a zoo nursery or shipped between facilities in a crate at night. Studbooks and “conservation” labels may apply to your species; they do not expand your horizon beyond walls, moats, or glass. Wild capture is less common for many mammals than it once was, but captivity is still the whole map.

Illustration cue: transfer crate and enclosure wall under security lighting.`,
      textOnlyVersion: `Most zoo animals live their entire lives under institutional management.`,
      media: scene("Zoo transfer and enclosure at night"),
      sources: [],
    },
    {
      slug: "display",
      title: "Life on display",
      sortOrder: 1,
      description: `Gates open; crowds arrive with food smells and flash photography. You may pace a worn path — a stereotypic loop that says the space is wrong even when keepers try. Feeding time is entertainment. Enrichment toys help; they do not become a forest. Closing time returns silence and the same boundaries.

Illustration cue: animal pacing by glass; blurred colourful visitors beyond.`,
      textOnlyVersion: `Daily life is shaped by enclosures and public viewing.`,
      media: scene("Zoo animal on display"),
      sources: [],
    },
    {
      slug: "later-life",
      title: "Later life",
      sortOrder: 2,
      description: `Breeding recommendations, transfers, aging exhibits, and end-of-life decisions belong to committees and budgets. You do not retire to the wild. Evening empties the paths; you remain.

Illustration cue: aging animal in an empty enclosure at blue hour.`,
      textOnlyVersion: `Institutions decide breeding, movement, and death.`,
      media: scene("Zoo enclosure after closing"),
      sources: [],
    },
  ],
};
