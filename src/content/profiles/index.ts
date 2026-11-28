/**
 * One file per life profile. Order here is the seed / admin display order.
 */
import type { ContentLifeProfile } from "@/lib/content-types";
import { existingDairyCow } from "./existing-dairy-cow";
import { existingOx } from "./existing-ox";
import { existingBreedingBull } from "./existing-breeding-bull";
import { existingBroilerChicken } from "./existing-broiler-chicken";
import { existingLayingHen } from "./existing-laying-hen";
import { existingLamb } from "./existing-lamb";
import { existingWoolSheep } from "./existing-wool-sheep";
import { existingPigMeat } from "./existing-pig-meat";
import { existingFarmedFish } from "./existing-farmed-fish";
import { existingAquariumFish } from "./existing-aquarium-fish";
import { existingGoat } from "./existing-goat";
import { existingLabAnimal } from "./existing-lab-animal";
import { existingFurAnimal } from "./existing-fur-animal";
import { existingLeatherCattle } from "./existing-leather-cattle";
import { existingSilkworm } from "./existing-silkworm";
import { existingRaceHorse } from "./existing-race-horse";
import { existingTransportHorse } from "./existing-transport-horse";
import { existingZooAnimal } from "./existing-zoo-animal";
import { existingCompanion } from "./existing-companion";
import { existingHumanSlaughterhouse } from "./existing-human-slaughterhouse";
import { existingHumanButcher } from "./existing-human-butcher";
import { existingHumanLeatherWorker } from "./existing-human-leather-worker";
import { existingHumanDairyWorker } from "./existing-human-dairy-worker";
import { existingHumanPoultryWorker } from "./existing-human-poultry-worker";
import { existingHumanFisher } from "./existing-human-fisher";
import { existingHumanFurWorker } from "./existing-human-fur-worker";
import { existingHumanLabTech } from "./existing-human-lab-tech";
import { existingWild } from "./existing-wild";
import { existingHuman } from "./existing-human";
import { veganHuman } from "./vegan-human";
import { veganSanctuary } from "./vegan-sanctuary";
import { veganWildDeer } from "./vegan-wild-deer";
import { veganWildBird } from "./vegan-wild-bird";
import { veganAquaticWild } from "./vegan-aquatic-wild";
import { veganWildGeneral } from "./vegan-wild-general";

export const lifeProfiles: ContentLifeProfile[] = [
  existingDairyCow,
  existingOx,
  existingBreedingBull,
  existingBroilerChicken,
  existingLayingHen,
  existingLamb,
  existingWoolSheep,
  existingPigMeat,
  existingFarmedFish,
  existingAquariumFish,
  existingGoat,
  existingLabAnimal,
  existingFurAnimal,
  existingLeatherCattle,
  existingSilkworm,
  existingRaceHorse,
  existingTransportHorse,
  existingZooAnimal,
  existingCompanion,
  existingHumanSlaughterhouse,
  existingHumanButcher,
  existingHumanLeatherWorker,
  existingHumanDairyWorker,
  existingHumanPoultryWorker,
  existingHumanFisher,
  existingHumanFurWorker,
  existingHumanLabTech,
  existingWild,
  existingHuman,
  veganHuman,
  veganSanctuary,
  veganWildDeer,
  veganWildBird,
  veganAquaticWild,
  veganWildGeneral,
];
