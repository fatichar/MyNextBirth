import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanButcher: ContentLifeProfile = {
  slug: "existing-human-butcher",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Butcher",
  summary:
    "You cut, bone, and sell animal bodies — skilled work standing on cold floors for hours.",
  sex: "not_applicable",
  industryOrUse: "butcher-labour",
  weight: 25,
  relevanceTags: ["labor.butcher", "diet.meat"],
  stages: stagesForWorker("butcher", {
    entry: `Apprenticeship starts with sweeping, then knives, then confidence on the block. A teacher corrects your grip. The shop’s shutters open on a street that wants steaks, not stories about the abattoir upstream.

Illustration cue: tiled shop half-open at morning; hooks and steel.`,
    daily: `You stand for hours. Saw, knife, cleaver; cold room exits and returns. Customers chat about weekend plans while you portion what was a life. Skill is real; so is the ache in your feet and the careful numbness that lets you finish the day.

Illustration cue: butcher block under bright display lighting; precise hands.`,
    social: `Closing means scrubbing pink water from tiles. Your back spasms in the car. Family sees the early nights and the quiet. The craft can be a point of pride and still sit heavy.

Illustration cue: mop and shutter at night; closed market street.`,
    agency: `Supermarkets and centralised packing undercut small shops. You may become a supermarket employee doing the same cuts under fluorescent lights with less autonomy. The animals still arrive already dead; your options narrow with the industry’s structure.

Illustration cue: key turning in a metal shutter.`,
  }),
};
