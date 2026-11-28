import type { ContentSpecies } from "@/lib/content-types";

export const species: ContentSpecies[] = [
  { slug: "human", name: "Human", description: "Homo sapiens — including workers in animal-use industries.", category: "human" },
  { slug: "cattle", name: "Cattle", description: "Domesticated bovines used for dairy, beef, labour, breeding, hide.", category: "farmed" },
  { slug: "chicken", name: "Chicken", description: "Domesticated fowl used for meat and eggs.", category: "farmed" },
  { slug: "pig", name: "Pig", description: "Domesticated swine raised primarily for meat.", category: "farmed" },
  { slug: "fish-farmed", name: "Farmed fish", description: "Aquatic animals raised in aquaculture systems.", category: "farmed" },
  { slug: "fish-aquarium", name: "Aquarium fish", description: "Fish kept in home or public aquaria for display.", category: "entertainment" },
  { slug: "goat", name: "Goat", description: "Domesticated goats used for milk, meat, or fibre.", category: "farmed" },
  { slug: "sheep", name: "Sheep", description: "Domesticated sheep used for meat, wool, or milk.", category: "farmed" },
  { slug: "lab-animal", name: "Laboratory animal", description: "Animals used in research and product testing.", category: "laboratory" },
  { slug: "fur-animal", name: "Animal raised for fur", description: "Animals bred or trapped for fur production.", category: "farmed" },
  { slug: "silkworm", name: "Silkworm", description: "Bombyx mori used in commercial silk production.", category: "farmed" },
  { slug: "horse", name: "Horse", description: "Horses used for racing, sport, or transport.", category: "entertainment" },
  { slug: "zoo-animal", name: "Zoo animal", description: "Animals kept in zoos or wildlife parks for public display.", category: "entertainment" },
  { slug: "companion-animal", name: "Companion animal", description: "Animals living with humans as companions.", category: "companion" },
  { slug: "wild-terrestrial", name: "Wild terrestrial animal", description: "Free-living land animals outside human use systems.", category: "wild" },
  { slug: "wild-bird", name: "Wild bird", description: "Free-living avian species.", category: "wild" },
  { slug: "wild-aquatic", name: "Wild aquatic animal", description: "Free-living aquatic animals.", category: "wild" },
  { slug: "sanctuary-animal", name: "Sanctuary or rescued animal", description: "Animals living in sanctuaries after rescue.", category: "sanctuary" },
];
