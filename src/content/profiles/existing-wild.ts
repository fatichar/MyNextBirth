import type { ContentLifeProfile } from "@/lib/content-types";
import { wildStages } from "./_stages";

export const existingWild: ContentLifeProfile = {
  slug: "existing-wild",
  speciesSlug: "wild-terrestrial",
  earthType: "EXISTING",
  active: false,
  title: "Wild animal on existing Earth",
  summary:
    "You are free-living — subject to nature and to human-altered landscapes, but not farmed as stock.",
  sex: "mixed",
  industryOrUse: "wild",
  weight: 50,
  relevanceTags: ["fallback.unlinked"],
  isFallback: true,
  stages: wildStages("wild land animal", {
    birth: `You are born in a den, thicket, or tall grass. No ear tag. No barn. Your mother is your infrastructure. Cold, rain, and predators are already real. The first days are hide and milk and silence when danger passes.

Illustration cue: newborn wild mammal in leaf litter; dappled forest light.`,
    foraging: `You learn what to eat by following and by trial. Territories and seasons matter. A road, a fence, or a housing estate may cut the route your parents used. You adapt or die. Beauty and hunger share the same dawn.

Illustration cue: animal foraging at misty forest edge; distant highway glow.`,
    threats: `Drought, disease, cars, poison, dogs, hunting, climate shifts — threats stack differently by place. You are not on a slaughter schedule, but human systems still write your odds.

Illustration cue: headlights cutting a night path across habitat.`,
    death: `Starvation, predation, injury, or age. No plant processes you; scavengers might. The ending is ecological, not commercial — and still can be hard.

Illustration cue: quiet forest floor; respectful, non-graphic.`,
  }),
};
