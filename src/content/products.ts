/**
 * Consumption sliders + animal conversion factors.
 *
 * Regional config: edit the product list, slider ranges and factors here.
 * Factors are deliberately conservative (high-yield, industrial systems and
 * no bycatch / feed fish / mortality before slaughter), so real numbers are
 * likely higher. Every factor is shown on /method with its source.
 */

export type ProductId =
  | "chicken"
  | "beef"
  | "pork"
  | "lamb"
  | "fish"
  | "shrimp"
  | "eggs"
  | "dairy";

export type AnimalKind =
  | "broiler"
  | "hen"
  | "maleChick"
  | "dairyCow"
  | "calf"
  | "beefCattle"
  | "pig"
  | "sheep"
  | "fish"
  | "shrimp";

export type AnimalYield = {
  animal: AnimalKind;
  /** Animals per one serving of the product. */
  perServing: number;
  /** How the factor is derived, shown on /method. */
  derivation: string;
};

export type Product = {
  id: ProductId;
  label: string;
  /** What one serving means, shown under the slider. */
  servingHint: string;
  /** Slider max, servings per week. */
  max: number;
  yields: AnimalYield[];
};

const MEAT_SERVING_KG = 0.1;

/** Edible (retail, boneless) meat per animal, kg. */
const EDIBLE_KG = {
  broiler: 1.1,
  beefCattle: 220,
  pig: 60,
  sheep: 16,
  fish: 0.35,
  shrimp: 0.012,
} as const;

/** Eggs a commercial hen lays over her productive life (~300/year × ~1.3 years). */
const EGGS_PER_HEN_LIFETIME = 400;
/** Litres of milk a high-yield dairy cow produces over ~3 lactations. */
const MILK_LITRES_PER_COW_LIFETIME = 20_000;
/** Calves born to keep a dairy cow lactating (about one per lactation, plus the one that replaces her). */
const CALVES_PER_DAIRY_COW = 4;
/** One dairy serving ≈ 250 ml milk-equivalent (a glass of milk, ~30 g cheese, a yoghurt pot). */
const DAIRY_SERVING_LITRES = 0.25;

function meat(animal: keyof typeof EDIBLE_KG, label: string): AnimalYield {
  return {
    animal,
    perServing: MEAT_SERVING_KG / EDIBLE_KG[animal],
    derivation: `100 g serving ÷ ~${EDIBLE_KG[animal]} kg edible meat per ${label}`,
  };
}

export const PRODUCTS: Product[] = [
  {
    id: "chicken",
    label: "Chicken",
    servingHint: "1 serving ≈ 100 g (a breast, a curry portion, a burger)",
    max: 21,
    yields: [meat("broiler", "broiler chicken")],
  },
  {
    id: "eggs",
    label: "Eggs",
    servingHint: "1 serving = 1 egg (including eggs in baking)",
    max: 21,
    yields: [
      {
        animal: "hen",
        perServing: 1 / EGGS_PER_HEN_LIFETIME,
        derivation: `1 egg ÷ ~${EGGS_PER_HEN_LIFETIME} eggs per hen's productive life`,
      },
      {
        animal: "maleChick",
        perServing: 1 / EGGS_PER_HEN_LIFETIME,
        derivation:
          "About one male chick is hatched (and usually killed on day one) for every laying hen",
      },
    ],
  },
  {
    id: "dairy",
    label: "Dairy",
    servingHint: "1 serving ≈ a glass of milk, a slice of cheese, a yoghurt, a milky tea or coffee",
    max: 35,
    yields: [
      {
        animal: "dairyCow",
        perServing: DAIRY_SERVING_LITRES / MILK_LITRES_PER_COW_LIFETIME,
        derivation: `0.25 L milk-equivalent ÷ ~${MILK_LITRES_PER_COW_LIFETIME.toLocaleString("en")} L per high-yield cow's life`,
      },
      {
        animal: "calf",
        perServing:
          (DAIRY_SERVING_LITRES / MILK_LITRES_PER_COW_LIFETIME) * CALVES_PER_DAIRY_COW,
        derivation: `~${CALVES_PER_DAIRY_COW} calves born per dairy cow to keep her lactating`,
      },
    ],
  },
  {
    id: "fish",
    label: "Fish",
    servingHint: "1 serving ≈ 100 g (a fillet, a tin of tuna, a fish curry portion)",
    max: 14,
    yields: [meat("fish", "fish")],
  },
  {
    id: "shrimp",
    label: "Prawns / shrimp",
    servingHint: "1 serving ≈ 100 g (about 8 prawns)",
    max: 14,
    yields: [meat("shrimp", "prawn")],
  },
  {
    id: "pork",
    label: "Pork",
    servingHint: "1 serving ≈ 100 g (bacon, ham, sausages, a chop)",
    max: 14,
    yields: [meat("pig", "pig")],
  },
  {
    id: "beef",
    label: "Beef",
    servingHint: "1 serving ≈ 100 g (a burger patty, a steak, mince)",
    max: 14,
    yields: [meat("beefCattle", "beef animal")],
  },
  {
    id: "lamb",
    label: "Mutton, lamb or goat",
    servingHint: "1 serving ≈ 100 g",
    max: 14,
    yields: [meat("sheep", "lamb or goat")],
  },
];

/**
 * Products asked about in the survey and adjustable on the impact screen.
 * The rest of PRODUCTS stays in the model (factors, /method, old journeys)
 * but is not asked and always counts as zero for new journeys.
 */
export const SURVEY_PRODUCT_IDS: ProductId[] = ["dairy", "chicken", "lamb", "fish"];

export const PRODUCT_IDS = PRODUCTS.map((p) => p.id) as [ProductId, ...ProductId[]];

export const PRODUCT_BY_ID: Record<ProductId, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p])
) as Record<ProductId, Product>;

export const SURVEY_PRODUCTS: Product[] = SURVEY_PRODUCT_IDS.map((id) => PRODUCT_BY_ID[id]);

export type AnimalInfo = {
  singular: string;
  plural: string;
  /** Short phrase for the field legend. */
  fate: string;
};

/** Display order in the animal field (largest numbers last so small groups stay visible). */
export const ANIMAL_ORDER: AnimalKind[] = [
  "dairyCow",
  "calf",
  "beefCattle",
  "pig",
  "sheep",
  "hen",
  "maleChick",
  "broiler",
  "fish",
  "shrimp",
];

export const ANIMALS: Record<AnimalKind, AnimalInfo> = {
  broiler: { singular: "chicken", plural: "chickens", fate: "raised for meat, killed at ~6 weeks" },
  hen: { singular: "hen", plural: "hens", fate: "kept for eggs, killed when laying slows" },
  maleChick: { singular: "male chick", plural: "male chicks", fate: "killed at hatching" },
  dairyCow: { singular: "dairy cow", plural: "dairy cows", fate: "kept pregnant for milk" },
  calf: { singular: "calf", plural: "calves", fate: "taken from their mothers" },
  beefCattle: { singular: "cow or bull", plural: "cattle", fate: "raised for beef" },
  pig: { singular: "pig", plural: "pigs", fate: "raised for meat, killed at ~6 months" },
  sheep: { singular: "lamb or goat", plural: "lambs and goats", fate: "raised for meat" },
  fish: { singular: "fish", plural: "fish", fate: "caught or farmed" },
  shrimp: { singular: "prawn", plural: "prawns", fate: "caught or farmed" },
};

export type AgeBracket =
  | "under18"
  | "18-24"
  | "25-34"
  | "35-44"
  | "45-54"
  | "55-64"
  | "65plus";

export const AGE_BRACKETS: { id: AgeBracket; label: string; midpoint: number }[] = [
  { id: "under18", label: "Under 18", midpoint: 15 },
  { id: "18-24", label: "18–24", midpoint: 21 },
  { id: "25-34", label: "25–34", midpoint: 30 },
  { id: "35-44", label: "35–44", midpoint: 40 },
  { id: "45-54", label: "45–54", midpoint: 50 },
  { id: "55-64", label: "55–64", midpoint: 60 },
  { id: "65plus", label: "65 or over", midpoint: 70 },
];

export const AGE_BRACKET_IDS = AGE_BRACKETS.map((a) => a.id) as [AgeBracket, ...AgeBracket[]];

/** Life expectancy used for "your remaining lifetime". */
export const LIFE_EXPECTANCY_YEARS = 78;
/** Floor so older visitors still see a meaningful horizon. */
export const MIN_REMAINING_YEARS = 8;

export const METHOD_SOURCES = [
  {
    title: "Weights, Measures, and Conversion Factors for Agricultural Commodities and Their Products (Agricultural Handbook 697)",
    publisher: "USDA Economic Research Service",
    notes: "Live weight → carcass → retail (boneless) yields for cattle, pigs, sheep and broilers.",
  },
  {
    title: "FAOSTAT — Livestock primary and production indices",
    publisher: "Food and Agriculture Organization of the United Nations",
    url: "https://www.fao.org/faostat/",
    notes: "Global carcass weights, milk yield per animal, egg production.",
  },
  {
    title: "Chickens and Eggs — annual summary",
    publisher: "USDA National Agricultural Statistics Service",
    notes: "Eggs per layer per year (~300 in high-yield flocks).",
  },
  {
    title: "Fish count estimates",
    publisher: "fishcount.org.uk (A. Mood & P. Brooke)",
    url: "https://fishcount.org.uk/",
    notes: "Numbers of individual fish behind tonnes landed or farmed; our fish factor excludes bycatch and feed fish.",
  },
];
