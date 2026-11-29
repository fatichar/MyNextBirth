import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanPoultryWorker: ContentLifeProfile = {
  slug: "existing-human-poultry-worker",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Poultry plant or farm worker",
  summary:
    "You catch birds, hang lines, or cut at speed — dust, cold, and repetition.",
  sex: "not_applicable",
  industryOrUse: "poultry-labour",
  weight: 28,
  relevanceTags: ["labor.poultry", "diet.meat", "diet.eggs"],
  stages: stagesForWorker("poultry worker", {
    entry: `A processing plant or contract farm offers shifts when other work does not. Hairnet, earplugs, locker number. Training is brief; speed is the real teacher.

Illustration cue: plant parking lot before dawn; safety posters.`,
    daily: `On the farm at catch time: dark house, red light, dust, grabbing birds by the legs into crates. In the plant: hang, cut, tray — thousands of identical motions. Wrist braces appear by month three for many. Line speed is a number managers raise when they can.

Illustration cue: processing line hands and birds as blurred motion; or catch crew in a dim shed.`,
    social: `Shared buses, shared pain, short breaks. Speaking up about speed can mark you. Home is recovery if you are lucky.

Illustration cue: workers on a bus in silence after shift.`,
    agency: `The line will not slow for your tendonitis. Another applicant is waiting. You weigh medical bills against a final paycheck.

Illustration cue: plant seen from the road; person standing beside a car deciding.`,
  }),
};
