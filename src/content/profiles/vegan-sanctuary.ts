import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const veganSanctuary: ContentLifeProfile = {
  slug: "vegan-sanctuary",
  speciesSlug: "sanctuary-animal",
  earthType: "VEGAN",
  title: "Rescued animal in sanctuary care",
  summary:
    "You live out your life in sanctuary after a history of use — care without production.",
  sex: "mixed",
  industryOrUse: "sanctuary",
  weight: 20,
  stages: [
    {
      slug: "refuge",
      title: "Refuge",
      sortOrder: 0,
      description: `You arrive with a past written on your body — ear tag scars, docked tail, fear of boots. The gate closes behind the trailer and does not open onto a slaughter queue. Straw is deep. Pasture exists for walking, not for finishing weight. Someone says your name without a flock number.

Illustration cue: sanctuary gate, golden hour, rescued animal stepping onto grass.`,
      textOnlyVersion: `Sanctuary prioritises care over production.`,
      media: scene("Sanctuary arrival"),
      sources: [],
    },
    {
      slug: "social-life",
      title: "Social life and care",
      sortOrder: 1,
      description: `You choose companions when you can. Dust baths, wallows, grooming, naps in sun — behaviours that production systems treat as inefficiencies. Vet care aims at comfort. You are not impregnated on a schedule. Days are ordinary on purpose.

Illustration cue: animals socialising; caregiver in soft middle distance.`,
      textOnlyVersion: `Social needs and health care are central.`,
      media: scene("Sanctuary social life"),
      sources: [],
    },
    {
      slug: "natural-death",
      title: "A life not ended for use",
      sortOrder: 2,
      description: `Age comes. Someone sits with you in the shade. Death is not timed for a market price. Grief is allowed. That is the whole difference of this ending.

Illustration cue: elder animal resting; human nearby; quiet shade.`,
      textOnlyVersion: `Life is not ended to produce commodities.`,
      media: scene("Sanctuary end of life"),
      sources: [],
    },
  ],
};
