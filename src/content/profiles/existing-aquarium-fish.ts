import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingAquariumFish: ContentLifeProfile = {
  slug: "existing-aquarium-fish",
  speciesSlug: "fish-aquarium",
  earthType: "EXISTING",
  active: false,
  title: "Fish in an aquarium",
  summary:
    "You live behind glass for human viewing — in a home tank or public display.",
  sex: "mixed",
  industryOrUse: "aquarium-display",
  geographicHint: "pet trade and public aquaria",
  weight: 30,
  relevanceTags: ["entertainment.aquarium"],
  stages: [
    {
      slug: "origin",
      title: "Capture or captive breeding",
      sortOrder: 0,
      description: `You may be captive-bred in a farm of shallow tanks, or caught from reefs and rivers and shipped in plastic bags stacked in polystyrene boxes. Oxygen, temperature, and time decide who survives the trade route. Wholesalers hold you under fluorescent tubes until a shop or online order moves you again.

Illustration cue: bagged ornamental fish in a dim wholesale room.`,
      textOnlyVersion: `Origins include hatcheries and wild collection into the ornamental trade.`,
      media: scene("Ornamental fish in transport bags"),
      sources: [],
    },
    {
      slug: "tank-life",
      title: "Life in a tank",
      sortOrder: 1,
      description: `Your world becomes a rectangle of glass. Filter hum, heater glow, artificial plants or real ones depending on the keeper’s skill. You can swim only as far as the silicone seams allow. Faces appear and vanish. Water changes are upheavals. Compatible tank-mates are a human guess; wrong guesses mean injury or death.

Some keepers provide excellent care; many do not. You cannot leave either way.

Illustration cue: side view of a small fish; huge distorted human eye beyond the glass.`,
      textOnlyVersion: `Daily life is limited to tank volume and whatever company humans choose.`,
      media: scene("Home aquarium life behind glass"),
      sources: [],
    },
    {
      slug: "end",
      title: "End of life",
      sortOrder: 2,
      description: `Disease, poor water, old age, or sudden “rehoming” into a toilet or garden pond in winter — endings vary. There is no slaughter line, but there is also no wild current waiting. Your body is small; the decisions about you are casual in a way farm slaughter is not, and still absolute.

Illustration cue: night-time home tank, single fish, dark living room beyond.`,
      textOnlyVersion: `End of life depends on owner knowledge, disease, or disposal.`,
      media: scene("Lone aquarium fish at night"),
      sources: [],
    },
  ],
};
