import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanSlaughterhouse: ContentLifeProfile = {
  slug: "existing-human-slaughterhouse",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Slaughterhouse worker",
  summary:
    "You are a human on the kill and cut floor — the hidden labour that turns living animals into products.",
  sex: "not_applicable",
  industryOrUse: "slaughter-labour",
  weight: 40,
  relevanceTags: ["labor.slaughter", "diet.meat", "diet.fish"],
  stages: stagesForWorker("slaughterhouse worker", {
    entry: `You take the job because the plant is hiring, the pay is better than retail, or a recruiter promised steady hours. Orientation covers knives, PPE, line speed, and not talking to press. At 4 a.m. the parking lot fills. Breath smokes in the cold under sodium lights. Inside, the smell hits first — then the noise.

Illustration cue: plant gate before dawn; hard hat; industrial sky.`,
    daily: `Your station is a few feet of stainless steel and motion that never stops. Animals or carcasses pass at a rate set by managers far from the floor. Repetitive force injures wrists, shoulders, backs. Blood and water sheet the floor; you learn not to slip. Psychological load is real even when nobody names it. Breaks are short. The line does not care if you slept.

Illustration cue: white coats, rails, hands and tools — architecture of the line, not gore close-ups.`,
    social: `You change out of soaked clothes in a locker room that never fully dries. Laundry at home carries the plant with it. Friends outside make jokes or change the subject. Some workers numb with alcohol or silence. Injury reports can feel like a risk to your job. You still need the wage.

Illustration cue: locker room benches; tired posture; evening kitchen with little conversation.`,
    agency: `In theory you can quit. In practice rent, migration status, debt, or lack of other local industry keep you cycling back through the same gate. Automation may erase jobs without erasing the need for someone to do the worst remaining tasks. Dawn returns.

Illustration cue: same gate at dusk; person calculating whether to return tomorrow.`,
  }),
};
