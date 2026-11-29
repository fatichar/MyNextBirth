import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingOx: ContentLifeProfile = {
  slug: "existing-ox",
  speciesSlug: "cattle",
  earthType: "EXISTING",
  active: false,
  title: "Ox used for draught or labour",
  summary:
    "You are cattle trained to pull ploughs, carts, or loads — a living engine where animal power still shapes the land.",
  sex: "male",
  industryOrUse: "draught-labour",
  geographicHint: "regions still using cattle for draught work",
  weight: 25,
  relevanceTags: ["diet.meat", "diet.dairy", "material.leather"],
  stages: stagesForFarmed("ox", "draught cattle", {
    conception: `Breeders choose cattle for bone, stamina, and temperament. You may be born into a village herd or a small farm where work animals are still capital. Mating can be natural or assisted; the goal is a strong calf who will later take the yoke.

Illustration cue: rural breeding yard, dust, wooden fences, distant fields.`,
    infancy: `As a calf you stay longer with your mother than a dairy calf might, but training talk begins early. People watch your gait and size. Castration is common for oxen so you grow manageable and focused on work rather than breeding fights.

Illustration cue: young calf in a village compound; yoke pieces leaning on a wall.`,
    growth: `Training starts with a light yoke or head collar, short pulls, voice commands. You learn to walk in pairs, stop at a shout, tolerate the beam across your neck. Mistakes meet the stick or the rein. Success means longer days in mud and sun.

Illustration cue: adolescent ox learning the yoke on a dusty path.`,
    adulthood: `You pull ploughs through hard soil, haul timber, or drag carts of harvest. Sweat darkens your coat; flies cluster; rest is whatever the driver allows. Your shoulders thicken under the same wood year after year.

Illustration cue: ox team mid-pull across a worked field under harsh noon light.`,
    end: `When joints fail or younger animals replace you, you may be sold to slaughter. There is rarely a pension for draught animals. The harness hangs empty on a post.

Illustration cue: old ox resting by a gate at dusk; empty harness on a fence.`,
  }),
};
