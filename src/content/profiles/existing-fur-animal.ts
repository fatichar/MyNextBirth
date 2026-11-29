import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingFurAnimal: ContentLifeProfile = {
  slug: "existing-fur-animal",
  speciesSlug: "fur-animal",
  earthType: "EXISTING",
  active: false,
  title: "Animal raised for fur",
  summary:
    "You are bred for your coat — often in wire cages — until pelting season.",
  sex: "mixed",
  industryOrUse: "fur",
  geographicHint: "fur farming regions (varies by ban status)",
  weight: 15,
  relevanceTags: ["material.fur"],
  stages: stagesForFarmed("fur animal", "fur", {
    growth: `Wire-bottom cages elevated over waste; outdoor sheds in rows. You pace, weave, or sit. Enrichment is minimal. The only metric that matters is pelt quality at kill time. Breeding stock remain; most of each year’s young exist for one winter coat.

Illustration cue: rows of fur cages under a long roof; one alert face at the wire.`,
    endTitle: "Killed for fur",
    end: `At peak winter fur you are killed by methods that vary by farm and law — gas, injection, or other. Skinning follows. The empty cage row is the honest picture of the industry’s purpose.

Illustration cue: silent cage rows after pelting; absence as subject.`,
  }),
};
