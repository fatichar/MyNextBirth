import type { ContentLifeProfile } from "@/lib/content-types";
import { wildStages } from "./_stages";

export const veganWildDeer: ContentLifeProfile = {
  slug: "vegan-wild-deer",
  speciesSlug: "wild-terrestrial",
  earthType: "VEGAN",
  title: "Wild deer",
  summary:
    "You are a free deer — not farmed or sport-hunted as commodity; still mortal in a real ecology.",
  sex: "mixed",
  industryOrUse: "wild",
  weight: 80,
  stages: wildStages("deer", {
    birth: `A fawn in leaf litter, spots matching light through canopy. Your mother leaves and returns on a rhythm older than farms. No tag. No barn. Fragility is real: many fawns do not see autumn.

Illustration cue: spotted fawn curled in dapple light.`,
    foraging: `You browse edges at twilight, freeze at sounds, follow seasons of mast and green. Winter ribs show through coat if forage fails. Freedom includes hunger.

Illustration cue: deer at forest edge, twilight, ears high.`,
    threats: `Wolves, dogs, cars, disease, deep snow. On a vegan Earth, sport hunting and deer farming are not the baseline human relationship — but roads and climate still matter.

Illustration cue: winter deer path; distant human infrastructure soft in background.`,
    death: `An ending in snow or leaves. Scavengers continue the cycle. No abattoir paperwork. Not gentle by guarantee — free of the production schedule.

Illustration cue: quiet winter clearing; respectful distance.`,
  }),
};
