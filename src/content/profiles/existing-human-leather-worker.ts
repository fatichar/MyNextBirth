import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanLeatherWorker: ContentLifeProfile = {
  slug: "existing-human-leather-worker",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Leather industry worker",
  summary:
    "You work in tanning or finishing — chemicals, wet floors, hides becoming fashion and upholstery.",
  sex: "not_applicable",
  industryOrUse: "leather-labour",
  weight: 20,
  relevanceTags: ["labor.leather", "material.leather"],
  stages: stagesForWorker("leather industry worker", {
    entry: `Tannery districts announce themselves by smell. You hire on for wet-blue processing, dyeing, or finishing. Boots, gloves, and a tolerance for chemical air are part of the uniform.

Illustration cue: drying racks of hides; drums; workers in rubber boots.`,
    daily: `Hides move through fleshing machines, lime pits or drums, tanning baths, dyes, and presses. Floors are wet; loads are heavy; shifts are long. In poorly regulated plants, protective gear is thin. The leather that leaves will be beautiful in a shop; the process is not.

Illustration cue: steam, colour vats, industrial wet room.`,
    social: `Health worries about skin and lungs live in the background. The neighbourhood may depend on the plant. Children learn the smell as normal.

Illustration cue: worker walking home past tannery roofs at sunset.`,
    agency: `Global brands set prices; you set your alarm. When plants close, the pollution may remain longer than the jobs.

Illustration cue: factory gate and a distant logo on a truck.`,
  }),
};
