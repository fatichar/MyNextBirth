"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { AssignedLife } from "@/lib/client-api";
import { Sprite, SpriteDefs, spriteForSpecies, type SpriteKind } from "@/components/game/sprites";
import { gameForLife } from "@/content/game";

type Props = {
  assigned: AssignedLife;
  onContinue: () => void;
};

const SPIN: SpriteKind[] = ["person", "bird", "pig", "fish", "sheep", "deer", "dairyCow", "hen", "calf", "broiler"];

/** "You don't get to choose" → silhouettes flicker → one of them is you. */
export function SpeciesReveal({ assigned, onContinue }: Props) {
  const [phase, setPhase] = useState<"condition" | "spinning" | "revealed">("condition");
  const [i, setI] = useState(0);
  const game = gameForLife(assigned);
  const hero = game.scenes[0]?.hero ?? spriteForSpecies(assigned.species.slug);

  useEffect(() => {
    if (phase !== "spinning") return;
    let n = 0;
    let delay = 90;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      n++;
      setI(n);
      delay *= 1.12;
      if (delay > 520) {
        setPhase("revealed");
        return;
      }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, delay);
    return () => clearTimeout(t);
  }, [phase]);

  const kind = phase === "revealed" ? hero : SPIN[i % SPIN.length]!;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 text-center">
      <AnimatePresence mode="wait">
        {phase === "condition" ? (
          <motion.div key="cond" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="space-y-10">
            <h2 className="font-serif text-3xl leading-snug text-void-50 sm:text-5xl">
              You don&apos;t get to choose
              <br />
              <span className="text-dawn-200">what</span> you are born as.
            </h2>
            <motion.button
              type="button"
              onClick={() => setPhase("spinning")}
              whileTap={{ scale: 0.96 }}
              className="rounded-full bg-dawn-500 px-10 py-4 text-lg font-medium text-void-950 hover:bg-dawn-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
            >
              Be born
            </motion.button>
          </motion.div>
        ) : (
          <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center" aria-live="polite">
            <div className="relative h-56 w-80 sm:h-72 sm:w-[28rem]">
              {phase === "revealed" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.6 }}
                  className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(249,199,132,0.35)_0%,transparent_65%)]"
                />
              )}
              <svg viewBox="-120 -110 240 140" className="absolute inset-0 h-full w-full" aria-hidden>
                <SpriteDefs />
                <motion.g
                  key={phase === "revealed" ? "hero" : i}
                  initial={{ opacity: phase === "revealed" ? 0 : 0.4, scale: phase === "revealed" ? 0.8 : 1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: phase === "revealed" ? 1.2 : 0.08 }}
                >
                  <Sprite
                    kind={kind}
                    size={kind === "person" ? 60 : 180}
                    color={phase === "revealed" ? "#f9c784" : "#7f74a3"}
                    strokeWidth={phase === "revealed" ? 3 : 2}
                    glow={phase === "revealed"}
                  />
                </motion.g>
              </svg>
            </div>
            {phase === "revealed" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 1 }} className="space-y-6">
                <p className="text-xs uppercase tracking-[0.3em] text-dawn-300/80">I am born as</p>
                <h2 className="font-serif text-3xl text-void-50 sm:text-5xl">{assigned.title}</h2>
                <motion.button
                  type="button"
                  onClick={onContinue}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full border border-dawn-300/60 px-10 py-4 text-lg text-dawn-100 hover:bg-dawn-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
                >
                  Open my eyes
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
