import type { AnimalKind } from "@/content/products";
import { ANIMAL_TINT, animalEye, animalPath } from "./animal-icons";

type Props = {
  kind: AnimalKind;
  width?: number;
  className?: string;
  stroke?: string;
  title?: string;
};

/** DOM version of the line-art icon (legend, fallback grid, escape scene). */
export function AnimalIcon({ kind, width = 48, className, stroke, title }: Props) {
  const color = stroke ?? ANIMAL_TINT[kind];
  const eye = animalEye(kind);
  return (
    <svg
      width={width}
      height={(width * 32) / 48}
      viewBox="0 0 48 32"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path
        d={animalPath(kind)}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {eye && <circle cx={eye[0]} cy={eye[1]} r={0.9} fill={color} />}
    </svg>
  );
}
