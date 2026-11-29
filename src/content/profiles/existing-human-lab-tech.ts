import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanLabTech: ContentLifeProfile = {
  slug: "existing-human-lab-tech",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Laboratory animal care or testing worker",
  summary:
    "You care for research animals or assist procedures — clean rooms and moral weight.",
  sex: "not_applicable",
  industryOrUse: "lab-labour",
  weight: 12,
  relevanceTags: ["labor.lab", "use.animal_testing"],
  stages: stagesForWorker("laboratory animal worker", {
    entry: `Badge, scrub colour, SOP binders. You may enter for science ideals or for a stable biotech wage. Training emphasises asepsis and documentation more than feelings.

Illustration cue: access control door; corridor of sealed animal rooms.`,
    daily: `Cage changes, health checks, dosing support, post-op monitoring. You learn each animal’s number. Some days are only husbandry; some days are endpoints. Efficiency is praised; grief is private.

Illustration cue: gloved hands changing a cage; soft animal shape; bright LEDs.`,
    social: `Friends outside imagine either heroism or monstrosity; neither matches the paperwork and the faces in the racks. You compartmentalise to sleep.

Illustration cue: person removing scrubs; ordinary evening bus.`,
    agency: `You can leave the field; student loans and specialised experience push you to stay. Hand on the keypad at shift’s end — access and complicity in one gesture.

Illustration cue: keypad and ID badge; end of hallway light.`,
  }),
};
