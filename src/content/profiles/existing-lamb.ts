import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingLamb: ContentLifeProfile = {
  slug: "existing-lamb",
  speciesSlug: "sheep",
  earthType: "EXISTING",
  active: false,
  title: "Lamb raised for meat",
  summary:
    "You are a lamb raised primarily for meat — from lambing paddock or shed to slaughter at a young age.",
  sex: "mixed",
  industryOrUse: "meat",
  geographicHint: "commercial sheep meat systems",
  weight: 55,
  relevanceTags: ["diet.meat"],
  products: ["lamb"],
  stages: stagesForFarmed("lamb", "sheep meat", {
    birth: `You are born on pasture or in a lambing shed in cold seasons. Your mother licks you dry; you stand and suckle. Farmers mark, tag, and sometimes dock tails or castrate males according to local practice. Twin and triplet births are common; weaker lambs may not survive the first nights.

Illustration cue: wet newborn lamb and ewe in straw or frost-rimed grass.`,
    infancy: `You follow the ewe, learn the flock, and grow on milk then grass. Mustering, dogs, and yards become familiar stress. The landscape can look pastoral in photographs; the destination of most lambs is still the meatworks.

Illustration cue: lambs pressed to a ewe; fence line always visible.`,
    growth: `Weaning separates you from the ewe. You fatten on pasture or finishing rations until carcass specifications are met. Trucks and saleyards appear in the life of many flocks as ordinary infrastructure.

Illustration cue: dense flock moving through a race under wide sky.`,
    endTitle: "Slaughter as a young animal",
    end: `At a fraction of a sheep’s natural lifespan you are drafted for slaughter. The truck ride, the yards, the plant — the same industrial ending as other meat animals, only smaller and younger.

Illustration cue: lambs’ faces through stock-crate slats at first light.`,
  }),
};
