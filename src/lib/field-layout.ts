/**
 * Pure layout for the animal field: groups of icons inside a pen, a gate on
 * the right, open ground beyond it. Shared by the canvas renderer and tests.
 */
import type { AnimalKind } from "@/content/products";

export type FieldGroup = { kind: AnimalKind; icons: number };

export type FieldLayout = {
  width: number;
  height: number;
  iconW: number;
  iconH: number;
  penRight: number;
  gate: { x: number; y: number; height: number };
  groups: {
    kind: AnimalKind;
    labelY: number;
    slots: { x: number; y: number }[];
  }[];
};

export const LABEL_H = 22;
const GROUP_GAP = 14;
const PAD = 12;

export function iconSizeFor(width: number): { iconW: number; iconH: number } {
  const iconW = width < 420 ? 21 : width < 720 ? 27 : 33;
  return { iconW, iconH: Math.round((iconW * 32) / 48) };
}

/**
 * Lays out `capacity` slots per group (capacity ≥ current icons, so adding
 * icons never moves existing ones).
 */
export function layoutField(width: number, groups: FieldGroup[]): FieldLayout {
  const { iconW, iconH } = iconSizeFor(width);
  const openGround = Math.max(48, Math.round(width * 0.16));
  const penRight = width - openGround;
  const cols = Math.max(4, Math.floor((penRight - PAD * 2) / iconW));

  let y = PAD;
  const out: FieldLayout["groups"] = [];
  for (const g of groups) {
    if (g.icons <= 0) continue;
    const labelY = y;
    y += LABEL_H;
    const slots: { x: number; y: number }[] = [];
    for (let i = 0; i < g.icons; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      slots.push({ x: PAD + col * iconW, y: y + row * (iconH + 2) });
    }
    const rows = Math.ceil(g.icons / cols);
    y += rows * (iconH + 2) + GROUP_GAP;
    out.push({ kind: g.kind, labelY, slots });
  }
  const height = Math.max(y + PAD - GROUP_GAP, 120);
  const gateH = Math.min(64, height * 0.4);
  return {
    width,
    height,
    iconW,
    iconH,
    penRight,
    gate: { x: penRight, y: height / 2 - gateH / 2, height: gateH },
    groups: out,
  };
}

/** Diff two icon counts per kind: which slot indexes leave and which arrive. */
export function diffIcons(
  before: number,
  after: number
): { leaving: number[]; arriving: number[] } {
  if (after < before) {
    return { leaving: range(after, before), arriving: [] };
  }
  return { leaving: [], arriving: range(before, after) };
}

function range(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = from; i < to; i++) out.push(i);
  return out;
}
