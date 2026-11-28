import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed, withInteractions } from "./_stages";
import { broilerInteractions } from "../interactions/broiler-chicken";

export const existingBroilerChicken: ContentLifeProfile = {
  slug: "existing-broiler-chicken",
  speciesSlug: "chicken",
  earthType: "EXISTING",
  title: "Chicken raised for meat",
  summary:
    "You are a broiler — bred to reach slaughter weight in a few weeks inside a crowded shed.",
  sex: "mixed",
  industryOrUse: "meat",
  geographicHint: "intensive broiler production (widespread)",
  weight: 200,
  relevanceTags: ["diet.meat"],
  products: ["chicken"],
  contentVersion: 2,
  stages: withInteractions(stagesForFarmed("broiler chicken", "meat chicken", {
    conception: `Parent birds live in separate breeding flocks. Eggs are collected daily, disinfected, and trucked to hatcheries. You are not an egg on a nest under a hen; you are one of tens of thousands of eggs in climate-controlled setters, turned automatically for about three weeks.

Illustration cue: endless incubator trays of eggs under warm orange light.`,
    birth: `On hatch day, trays move into hatchers. You break the shell among a roaring sea of chicks. Workers empty trays onto belts; chicks drop, peep, and are counted. There is no mother. Vaccines may be sprayed in mass. You are boxed for transport to a grow-out farm the same day or soon after.

Illustration cue: wet chicks on a hatchery belt under harsh industrial light.`,
    infancy: `The broiler house is a vast enclosed rectangle. Soft litter covers the floor. Heat lamps or whole-house heat keep you warm. Feed pans and water lines are everywhere. At first there is room; within days the flock fills the space like a moving yellow carpet.

Illustration cue: sea of chicks on shavings receding to a vanishing point.`,
    growth: `Selective breeding makes you gain weight at an extreme rate. Legs and hearts struggle to keep up. By mid-growth you rest more than you walk. Litter may cake with waste; ammonia burns eyes and lungs in poorly managed houses. Light schedules keep you eating. In roughly five to seven weeks you reach “market weight” while still a juvenile bird by natural standards.

Illustration cue: dim shed packed with heavy white birds, little empty floor.`,
    endTitle: "Slaughter at a young age",
    end: `Catching crews enter at night under blue or red light to reduce panic. You are grabbed by the legs, crammed into crates, stacked on trucks. At the plant you are hung, stunned, and killed on a high-speed line. Your whole life may have been shorter than a school term.

Illustration cue: stacked chick crates on a truck at dawn; plant silhouette; non-graphic.`,
  }), broilerInteractions),
};
