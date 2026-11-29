"use client";

import { motion } from "framer-motion";
import type { EarthType } from "@prisma/client";
import { Sprite, SpriteDefs, type SpriteKind } from "@/components/game/sprites";
import { rand } from "@/components/game/SceneArt";
import { cn } from "@/lib/utils";

type Props = {
  earth: EarthType;
  title: string;
  description: string;
  disabled?: boolean;
  onSelect: () => void;
};

const KINDS: SpriteKind[] = ["dairyCow", "sheep", "hen", "pig", "calf", "broiler"];

/** A small living picture of each world: animals behind bars, or animals roaming. */
function Vignette({ earth }: { earth: EarthType }) {
  const caged = earth === "EXISTING";
  return (
    <svg viewBox="0 0 400 200" className="h-full w-full" aria-hidden>
      <SpriteDefs />
      <defs>
        <linearGradient id={`v-${earth}`} x1="0" y1="0" x2="0" y2="1">
          {caged ? (
            <>
              <stop offset="0" stopColor="#121624" />
              <stop offset="1" stopColor="#252a3c" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#3a4a7a" />
              <stop offset="0.75" stopColor="#c98a5a" />
              <stop offset="1" stopColor="#f2c88a" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width={400} height={200} fill={`url(#v-${earth})`} />
      {!caged && <circle cx={300} cy={110} r={34} fill="#fdf8f0" opacity={0.5} />}
      <path d={caged ? "M0 160 H400 V200 H0Z" : "M0 150 Q120 120 240 140 T400 130 V200 H0Z"} fill={caged ? "#0e0c16" : "#2a4438"} />
      {KINDS.map((k, i) => {
        const x = 40 + i * 62 + rand(i, 3) * 10;
        const y = caged ? 168 : 150 + rand(i, 5) * 30;
        return (
          <g key={k} transform={`translate(${x} ${y})`}>
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values={caged ? "0 0;0 -1;0 0" : `0 0;${10 + rand(i, 7) * 14} -6;${20 + rand(i, 7) * 20} 0;${10 + rand(i, 7) * 14} -6;0 0`}
                dur={`${caged ? 2.4 : 5 + rand(i, 2) * 4}s`}
                repeatCount="indefinite"
              />
              <Sprite kind={k} size={caged ? 44 : 50} color={caged ? "#7f74a3" : "#fdf8f0"} strokeWidth={1.8} flip={!caged && rand(i, 9) > 0.5} />
            </g>
          </g>
        );
      })}
      {caged && (
        <g stroke="#8b9bb4" strokeWidth={2.5} opacity={0.85}>
          {Array.from({ length: 21 }, (_, i) => (
            <line key={i} x1={i * 20} y1={60} x2={i * 20} y2={180} />
          ))}
          <line x1={0} y1={60} x2={400} y2={60} />
          <line x1={0} y1={120} x2={400} y2={120} />
        </g>
      )}
    </svg>
  );
}

export function EarthChoiceCard({ earth, title, description, disabled, onSelect }: Props) {
  const isExisting = earth === "EXISTING";
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-3xl border text-left",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 focus-visible:ring-offset-2 focus-visible:ring-offset-void-950",
        "disabled:cursor-wait disabled:opacity-70",
        isExisting
          ? "border-earth-existing-light/20 hover:border-earth-existing-light/50"
          : "border-earth-vegan-light/25 hover:border-earth-vegan-light/60 hover:shadow-[0_20px_80px_-30px_rgba(155,184,168,0.6)]"
      )}
    >
      <div className="aspect-[2/1] w-full">
        <Vignette earth={earth} />
      </div>
      <div className="bg-void-950/90 p-5 sm:p-6">
        <h3 className="font-serif text-2xl leading-tight text-void-50 sm:text-3xl">{title}</h3>
        <p className="mt-2 text-sm text-void-400 sm:text-base">{description}</p>
        <span className="mt-4 inline-block text-sm font-medium text-dawn-300 transition-transform group-hover:translate-x-1">
          Be born here →
        </span>
      </div>
    </motion.button>
  );
}
