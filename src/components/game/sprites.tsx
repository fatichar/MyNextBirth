import type { AnimalKind } from "@/content/products";
import { ANIMAL_TINT, animalEye, animalPath } from "@/components/impact/animal-icons";

/** Everything that can appear in a scene: farmed animals plus a few others. */
export type SpriteKind = AnimalKind | "chick" | "person" | "bird" | "deer";

/** Extra line-art for the game, in the same 48×32 box (person: 24×48). */
const EXTRA: Record<"bird" | "deer", { d: string; eye: [number, number] }> = {
  bird: {
    d: "M6 17Q14 8 22 15Q24 12 27 15Q35 8 43 17 M22 15Q24.5 20 27 15 M24.5 13.5L24.5 12",
    eye: [25.5, 14.5],
  },
  deer: {
    d: "M12 15Q12 11 16 11L30 11Q33 11 34 13.5L37 12.5Q40.5 12.5 41 15.5L41 17.5Q41 19 39 19L35 19Q34 22 31 22L16 22Q12 22 12 18Z M15 22V30 M19 22V30 M28 22V30 M32 22V30 M36 12.5L35 7L32.5 4.5 M35 7L37.5 4 M38.5 12.5L40 7.5L42.5 5 M12 15Q10 14 10.5 12",
    eye: [38.5, 15],
  },
};

const PERSON = "M12 12V29 M12 16L5 25 M12 16L19 25 M12 29L7 46 M12 29L17 46";

export const SPRITE_TINT: Record<SpriteKind, string> = {
  ...ANIMAL_TINT,
  chick: ANIMAL_TINT.maleChick,
  person: "#d1cde0",
  bird: "#e8e6ef",
  deer: "#e9bc7e",
};

/** Which sprite plays a species when no game script exists for the life. */
export function spriteForSpecies(speciesSlug: string): SpriteKind {
  switch (speciesSlug) {
    case "cattle":
    case "sanctuary-animal":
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
    case "wild-bird":
      return "bird";
    case "human":
      return "person";
    default:
      return "deer";
  }
}

type Props = {
  kind: SpriteKind;
  /** Width in scene units (person: height ≈ width × 2). */
  size: number;
  color?: string;
  strokeWidth?: number;
  /** Soft halo: used for the player's own animal. */
  glow?: boolean;
  /** Face left instead of right. */
  flip?: boolean;
  opacity?: number;
};

/**
 * Line-art sprite as an SVG <g>, anchored at its feet (bottom centre) so the
 * parent can place it with a single translate.
 */
export function Sprite({ kind, size, color, strokeWidth = 2.2, glow, flip, opacity = 1 }: Props) {
  const stroke = color ?? SPRITE_TINT[kind];
  const common = {
    fill: "none",
    stroke,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
    filter: glow ? "url(#game-glow)" : undefined,
  };

  if (kind === "person") {
    const s = size / 24;
    return (
      <g transform={`scale(${flip ? -1 : 1},1) translate(${-12 * s},${-46 * s}) scale(${s})`} opacity={opacity}>
        <circle cx={12} cy={6.5} r={5} {...common} />
        <path d={PERSON} {...common} />
      </g>
    );
  }

  const base = kind === "chick" ? "maleChick" : kind;
  const d = base === "bird" || base === "deer" ? EXTRA[base].d : animalPath(base);
  const eye = base === "bird" || base === "deer" ? EXTRA[base].eye : animalEye(base);
  const s = size / 48;
  return (
    <g transform={`scale(${flip ? -1 : 1},1) translate(${-24 * s},${-29 * s}) scale(${s})`} opacity={opacity}>
      <path d={d} {...common} />
      {eye && <circle cx={eye[0]} cy={eye[1]} r={1} fill={stroke} />}
    </g>
  );
}

/** Shared SVG defs: glow filter for the hero. Render once per <svg>. */
export function SpriteDefs() {
  return (
    <defs>
      <filter id="game-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}
