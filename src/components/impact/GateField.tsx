"use client";

import { memo, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import type { AnimalKind } from "@/content/products";
import { Sprite, SpriteDefs } from "@/components/game/sprites";
import { rand } from "@/components/game/SceneArt";
import { iconCount } from "@/lib/impact";

export type FieldGroup = { kind: AnimalKind; before: number; now: number; scale: number };

type Props = {
  groups: FieldGroup[];
  /** 0 (nothing released) … 1 (everyone free): lights the sky and the meadow. */
  progress: number;
  /** Commitment made: gate wide, light bursts over the meadow. */
  celebrate?: boolean;
  reducedMotion?: boolean;
};

const VW = 1000;
const VH = 540;
const PEN = { x0: 50, x1: 580, y0: 300, y1: 500 };
const MEADOW = { x0: 680, x1: 975, y0: 320, y1: 505 };
const GATE = { x: 612, y: 405 };

type Icon = { key: string; kind: AnimalKind; free: boolean; pen: [number, number]; meadow: [number, number]; order: number };

function layout(groups: FieldGroup[]) {
  const icons: Omit<Icon, "pen" | "meadow">[] = [];
  let order = 0;
  for (const g of groups) {
    const total = iconCount(g.before, g.scale);
    const inPen = iconCount(g.now, g.scale);
    for (let i = 0; i < total; i++) {
      // The last icons of a group are the first to leave.
      icons.push({ key: `${g.kind}-${i}`, kind: g.kind, free: i >= inPen, order: order++ });
    }
  }
  const n = Math.max(icons.length, 1);
  // Pen: a loose grid, back rows higher and smaller.
  const cols = Math.max(4, Math.ceil(Math.sqrt(n * 2.6)));
  const rows = Math.ceil(n / cols);
  const cellW = (PEN.x1 - PEN.x0) / cols;
  const cellH = (PEN.y1 - PEN.y0) / Math.max(rows, 1);
  const size = Math.max(20, Math.min(84, cellW * 1.15, cellH * 1.9));
  const placed: Icon[] = icons.map((ic, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const px = PEN.x0 + (c + 0.5 + (rand(i, 3) - 0.5) * 0.5) * cellW;
    const py = PEN.y0 + (r + 0.8) * cellH + (rand(i, 5) - 0.5) * cellH * 0.3;
    const mx = MEADOW.x0 + rand(i, 7) * (MEADOW.x1 - MEADOW.x0);
    const my = MEADOW.y0 + rand(i, 9) * (MEADOW.y1 - MEADOW.y0);
    return { ...ic, pen: [px, py], meadow: [mx, my] };
  });
  // Draw back-to-front so nearer animals overlap farther ones.
  return { icons: placed, size };
}

const PEN_COLOR = "#a9a2c4";
const FREE_COLOR = "#cfe8d6";

const FieldIcon = memo(function FieldIcon({ icon, size, delay, reduced }: { icon: Icon; size: number; delay: number; reduced: boolean }) {
  // Keyframes are rebuilt only when the icon crosses the gate (stable across re-renders).
  const ref = useRef<{ free: boolean; layoutKey: string; anim: { x: number | number[]; y: number | number[]; transition: object } } | null>(null);
  const layoutKey = `${icon.pen.join()}|${icon.meadow.join()}`;
  const [px, py] = icon.pen;
  const [mx, my] = icon.meadow;
  if (!ref.current || ref.current.layoutKey !== layoutKey) {
    const [x, y] = icon.free ? [mx, my] : [px, py];
    ref.current = { free: icon.free, layoutKey, anim: { x, y, transition: { duration: 0 } } };
  } else if (ref.current.free !== icon.free) {
    const gy = GATE.y + (rand(icon.order, 11) - 0.5) * 50;
    const anim = reduced
      ? { x: icon.free ? mx : px, y: icon.free ? my : py, transition: { duration: 0 } }
      : {
          x: icon.free ? [px, GATE.x - 20, GATE.x + 40, mx] : [mx, GATE.x + 40, GATE.x - 20, px],
          y: icon.free ? [py, gy, gy, my] : [my, gy, gy, py],
          transition: { duration: 2.4, times: [0, 0.45, 0.6, 1], ease: "easeInOut", delay },
        };
    ref.current = { free: icon.free, layoutKey, anim };
  }
  const anim = ref.current.anim;
  const first = (v: number | number[]) => (Array.isArray(v) ? v[0]! : v);

  const flip = !icon.free && rand(icon.order, 13) > 0.6;
  return (
    <motion.g initial={{ x: first(anim.x), y: first(anim.y) }} animate={{ x: anim.x, y: anim.y }} transition={anim.transition}>
      <g>
        {!reduced && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values={icon.free ? "0 0; 0 -7; 0 0; 0 0" : "0 0; 0 -1.5; 0 0"}
            keyTimes={icon.free ? "0;0.2;0.4;1" : "0;0.5;1"}
            dur={`${icon.free ? 1.4 + rand(icon.order, 2) : 2.4 + rand(icon.order, 4)}s`}
            repeatCount="indefinite"
          />
        )}
        <Sprite
          kind={icon.kind}
          size={size}
          color={icon.free ? FREE_COLOR : PEN_COLOR}
          strokeWidth={icon.free ? 2.2 : 1.8}
          opacity={icon.free ? 1 : 0.75}
          flip={flip}
          glow={icon.free}
        />
      </g>
    </motion.g>
  );
});

export function GateField({ groups, progress, celebrate, reducedMotion = false }: Props) {
  const { icons, size } = useMemo(() => layout(groups), [groups]);
  const anyFree = icons.some((i) => i.free);
  const open = celebrate ? 1 : anyFree ? 0.85 : 0;

  // Stagger: icons crossing now leave one after another.
  const crossingOrder = new Map<string, number>();
  let k = 0;
  for (const ic of icons) crossingOrder.set(ic.key, k++);

  const sorted = [...icons].sort((a, b) => (a.free ? a.meadow[1] : a.pen[1]) - (b.free ? b.meadow[1] : b.pen[1]));
  const p = Math.max(0, Math.min(1, progress));

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="h-auto w-full" role="img" aria-label="Your animals behind a fence, and a meadow beyond an open gate">
      <SpriteDefs />
      <defs>
        <linearGradient id="gf-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f0c1c" />
          <stop offset="1" stopColor="#231c38" />
        </linearGradient>
        <linearGradient id="gf-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4a7a" />
          <stop offset="0.7" stopColor="#c98a5a" />
          <stop offset="1" stopColor="#f2c88a" />
        </linearGradient>
        <radialGradient id="gf-burst" cx="0.82" cy="0.6" r="0.5">
          <stop offset="0" stopColor="#fdf8f0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fdf8f0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={VW} height={VH} fill="url(#gf-dusk)" />
      <motion.rect width={VW} height={VH} fill="url(#gf-dawn)" animate={{ opacity: 0.15 + p * 0.85 }} transition={{ duration: 1.6 }} />
      <motion.circle cx={840} cy={330} r={58} fill="#fdf8f0" initial={false} animate={{ cy: 330 - p * 150, opacity: 0.15 + p * 0.65 }} transition={{ duration: 1.8 }} />

      {/* Meadow */}
      <motion.path d="M620 330 Q760 290 1000 310 V540 H620 Z" fill="#2a4438" animate={{ opacity: 0.35 + p * 0.65 }} transition={{ duration: 1.6 }} />
      {Array.from({ length: 26 }, (_, i) => (
        <motion.circle
          key={i}
          cx={650 + rand(i, 41) * 340}
          cy={340 + rand(i, 43) * 190}
          r={2.5}
          fill={["#f2d8b0", "#f0b7b0", "#fdf8f0"][i % 3]}
          animate={{ opacity: p > rand(i, 47) * 0.8 ? 0.9 : 0 }}
          transition={{ duration: 1 }}
        />
      ))}

      {/* Pen floor and fence */}
      <rect x={20} y={280} width={600} height={260} fill="#100d1a" />
      <g stroke="#8b9bb4" strokeLinecap="round">
        <line x1={20} y1={280} x2={612} y2={280} strokeWidth={2} strokeOpacity={0.5} />
        <line x1={20} y1={300} x2={612} y2={300} strokeWidth={1.5} strokeOpacity={0.35} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={20 + i * 74} y1={262} x2={20 + i * 74} y2={300} strokeWidth={3} strokeOpacity={0.5} />
        ))}
        <line x1={612} y1={262} x2={612} y2={360} strokeWidth={5} />
        <line x1={612} y1={450} x2={612} y2={540} strokeWidth={5} />
      </g>

      {/* Animals */}
      {sorted.map((ic) => (
        <FieldIcon key={ic.key} icon={ic} size={size} delay={(crossingOrder.get(ic.key)! % 40) * 0.05} reduced={reducedMotion} />
      ))}

      {/* Front fence, then the boom gate */}
      <g stroke="#8b9bb4" strokeLinecap="round" strokeOpacity={0.9}>
        <line x1={20} y1={520} x2={612} y2={520} strokeWidth={2.5} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={20 + i * 74} y1={500} x2={20 + i * 74} y2={540} strokeWidth={4} />
        ))}
      </g>
      <motion.g style={{ originX: "612px", originY: "360px" }} animate={{ rotate: -82 * open }} transition={{ type: "spring", stiffness: 40, damping: 9 }}>
        <rect x={606} y={360} width={12} height={92} rx={3} fill={open > 0 ? "#9bb8a8" : "#8b9bb4"} />
        <line x1={612} y1={372} x2={612} y2={440} stroke="#0c0a14" strokeWidth={2} strokeDasharray="6 6" />
      </motion.g>
      <circle cx={612} cy={360} r={6} fill="#e8e6ef" />

      {celebrate && (
        <motion.rect
          width={VW}
          height={VH}
          fill="url(#gf-burst)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.5] }}
          transition={{ duration: reducedMotion ? 0 : 2 }}
        />
      )}
    </svg>
  );
}
