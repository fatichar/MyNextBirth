import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed, withInteractions } from "./_stages";
import { pigInteractions } from "../interactions/pig";

export const existingPigMeat: ContentLifeProfile = {
  slug: "existing-pig-meat",
  speciesSlug: "pig",
  earthType: "EXISTING",
  active: false,
  title: "Pig raised for meat",
  summary:
    "You are a pig in industrial or commercial meat production — smart, social, often on concrete and slats.",
  sex: "mixed",
  industryOrUse: "meat",
  geographicHint: "commercial pig production",
  weight: 100,
  relevanceTags: ["diet.meat"],
  products: ["pork"],
  contentVersion: 2,
  stages: withInteractions(stagesForFarmed("pig", "pig meat", {
    birth: `Your mother may farrow in a crate so narrow she cannot turn, built to stop her crushing piglets — and to stop her building a nest or walking. You are born onto cold flooring under a heat lamp, one of a large litter. Teeth clipping, tail docking, and castration of males often happen in the first days without individual pain relief in many systems.

Illustration cue: farrowing crate, sow’s outline, piglets under a lamp — restrained composition.`,
    infancy: `After a short nursing period you are weaned early into nursery pens with strangers. You want to root and play; the environment offers little. Crowding and mixing cause fights. Feed is optimised for growth curves.

Illustration cue: weaned piglets in a barren pen, snouts at empty corners.`,
    growth: `Finisher barns hold you until slaughter weight. Slatted floors let waste fall through. Enrichment, if present, may be a single chain or wood piece for dozens of pigs. Boredom and density shape behaviour. You grow fast toward the truck date.

Illustration cue: long aisle of finisher pens, automatic feeders, low light.`,
    end: `Loading boards and noise push you onto trucks. At the plant the line is fast. Your intelligence does not change the schedule.

Illustration cue: pigs on a loading ramp in blue pre-dawn light; non-graphic.`,
  }), pigInteractions),
};
