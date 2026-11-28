import type { AnimalKind } from "@/content/products";

/**
 * Line-art silhouettes (48×32, facing right). One source for the canvas field,
 * the static fallback, the escape scene and the share card.
 * Placeholder art: replace paths with an illustrator's versions any time.
 */
const PATHS: Record<AnimalKind, string> = {
  dairyCow:
    "M8 12Q8 8 13 8L32 8Q36 8 37 11L40 10Q44 10 45 13L45 16Q45 18 42 18L38 18Q37 21 34 21L13 21Q8 21 8 16Z M12 21V28 M17 21V28 M29 21V28 M34 21V28 M8 12Q5 13 5 19 M40 10L39 6.5 M21 21Q23.5 24.5 26 21 M16 11Q19 14 23 11",
  calf:
    "M14 15Q14 12 18 12L29 12Q32 12 33 14L35 13.5Q38.5 13.5 39 16L39 18Q39 19.5 37 19.5L33.5 19.5Q33 22 30 22L18 22Q14 22 14 18.5Z M17 22V28 M21 22V28 M27 22V28 M31 22V28 M14 15Q11.5 16 11.5 20 M35 13.5L36.5 11",
  beefCattle:
    "M7 12Q7 7 13 7L32 7Q36 7 37 10L40 9Q44.5 9 45 12.5L45 16Q45 18 42 18L38 18Q37 22 33 22L13 22Q7 22 7 16Z M11 22V28 M16 22V28 M29 22V28 M34 22V28 M7 12Q4 13 4 19 M40 9L41.5 5.5 M40 9L38 5.5",
  pig: "M9 14Q9 8 17 8L31 8Q38 8 39 12.5L43 12.5Q44.5 14.5 43 17L39 17Q38 21 31 21L17 21Q9 21 9 14Z M14 21V26 M19 21V26 M28 21V26 M33 21V26 M9 13Q6 12 7 9.5Q8.5 8.5 9.5 10 M34 8.5L36.5 5.5L37.5 10 M41.5 14V15.5",
  sheep:
    "M10 14q0-5 4-5q2-3 5-1q3-3 6 0q3-2 5 1q4 0 4 5q0 5-4 5q-2 3-5 1q-3 2-6 0q-3 2-5-1q-4 0-4-5Z M37 10q5 0 6 3.5q0 3.5-3.5 3.5q-2.5 0-2.5-2.5 M15 20V27 M19 20V27 M29 20V27 M33 20V27",
  broiler:
    "M14 18Q12 10 20 9L26 9Q28 5 31 5Q34 5 34 8L37.5 9L34 10.5Q35 16 30 20Q24 24 18 22Q14 21 14 18Z M14 16L9 11L12 17.5 M30 5q1-2.5 2 0q1-2.5 2 0 M22 22.5V28 M26 22V28 M20 28H24 M24 28H28 M19 14q4 4 9 1",
  hen: "M13 18Q11 11 19 10L25 10Q27 6 30 6Q33 6 33 9L36.5 10L33 11.5Q34 17 29 20.5Q23 24 17 22Q13 21 13 18Z M13 16L7 9L9 13L6 14L11.5 18 M29 6q1-2.5 2 0q1-2.5 2 0 M21 22.5V28 M25 22V28 M19 28H23 M23 28H27 M18 15q4 3.5 9 1",
  maleChick:
    "M18 20a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M27 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M35 12L38 13L35 14 M23 27V29.5 M27 27V29.5 M21 19q3 3 6 0",
  fish: "M8 16Q18 6 30 10Q36 12 40 16Q36 20 30 22Q18 26 8 16Z M8 16L3 11L4.5 16L3 21Z M30 12q-2.5 4 0 8 M20 11.5L23 8.5L26 10.5",
  shrimp:
    "M12 10Q26 4 36 12Q40 18 34 24Q30 26 28 22Q32 18 28 14Q20 10 12 14Z M12 10L6 8 M12 14L6 16 M36 12Q44 6 46 2 M35 11Q42 8 44 6 M20 13L19 18 M24 14L23 19 M28 16L27 21",
};

const EYES: Partial<Record<AnimalKind, [number, number]>> = {
  dairyCow: [42, 13],
  calf: [36.5, 15.5],
  beefCattle: [42, 12.5],
  pig: [36, 12],
  sheep: [40, 12.5],
  broiler: [32, 8],
  hen: [31, 9],
  maleChick: [32, 11.5],
  fish: [34, 15],
  shrimp: [33, 13],
};

/** Warm, low-saturation tints readable on the dark background. */
export const ANIMAL_TINT: Record<AnimalKind, string> = {
  dairyCow: "#f2d8b0",
  calf: "#f9edd9",
  beefCattle: "#e9bc7e",
  pig: "#f0b7b0",
  sheep: "#e8e6ef",
  broiler: "#f4f3f7",
  hen: "#e9bc7e",
  maleChick: "#f7e3a1",
  fish: "#a9c4d8",
  shrimp: "#f0a58a",
};

export function animalSvg(
  kind: AnimalKind,
  opts: { stroke?: string; strokeWidth?: number; width?: number } = {}
): string {
  const stroke = opts.stroke ?? ANIMAL_TINT[kind];
  const sw = opts.strokeWidth ?? 1.6;
  const w = opts.width ?? 48;
  const h = (w * 32) / 48;
  const eye = EYES[kind];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 48 32"><path d="${PATHS[kind]}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>${
    eye ? `<circle cx="${eye[0]}" cy="${eye[1]}" r="0.9" fill="${stroke}"/>` : ""
  }</svg>`;
}

export function animalPath(kind: AnimalKind): string {
  return PATHS[kind];
}

export function animalEye(kind: AnimalKind): [number, number] | undefined {
  return EYES[kind];
}

/** Which silhouette represents a species in the escape scene. */
export function iconForSpecies(speciesSlug: string): AnimalKind | null {
  switch (speciesSlug) {
    case "cattle":
      return "dairyCow";
    case "chicken":
      return "hen";
    case "pig":
      return "pig";
    case "sheep":
    case "goat":
      return "sheep";
    case "fish-farmed":
    case "fish-aquarium":
    case "wild-aquatic":
      return "fish";
    default:
      return null;
  }
}
