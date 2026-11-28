"use client";

/**
 * Interactive escape moment: the viewer, as the animal, tries to get away.
 * Every attempt fails. The aim is felt powerlessness (perspective-taking),
 * not punishment. Framer Motion + SVG; swap the figure for a Rive state
 * machine (try → blocked → give up) once illustrated assets exist.
 */
import { useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import type { EscapeMoment } from "@/lib/content-types";
import type { AnimalKind } from "@/content/products";
import { AnimalIcon } from "@/components/impact/AnimalIcon";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  escape: EscapeMoment;
  icon: AnimalKind | null;
  onAttempt: (actionIndex: number) => void;
};

export function EscapeScene({ escape, icon, onAttempt }: Props) {
  const [tried, setTried] = useState<number[]>([]);
  const [stopped, setStopped] = useState(false);
  const controls = useAnimationControls();
  const reduce = useReducedMotion();

  const done = stopped || tried.length === escape.actions.length;

  async function attempt(i: number) {
    if (tried.includes(i) || done) return;
    setTried((t) => [...t, i]);
    onAttempt(i);
    if (!reduce) {
      await controls.start({
        x: [0, 26, 18, 30, 0],
        rotate: [0, -3, 2, -2, 0],
        transition: { duration: 0.9, ease: "easeInOut" },
      });
    }
  }

  return (
    <section
      className="space-y-4 rounded-2xl border border-dawn-500/20 bg-void-950/60 p-5"
      aria-label="Try to get out"
    >
      <div className="relative mx-auto flex h-28 w-full max-w-sm items-end justify-center overflow-hidden rounded-xl bg-void-900/80">
        {/* bars */}
        <div className="pointer-events-none absolute inset-y-2 right-10 flex gap-2" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="w-1 rounded bg-void-500/70" />
          ))}
        </div>
        <motion.div animate={controls} className="mb-3">
          {icon ? (
            <AnimalIcon kind={icon} width={120} />
          ) : (
            <span className="block h-16 w-24 rounded-full border border-void-400" aria-hidden />
          )}
        </motion.div>
      </div>

      <p className="leading-relaxed text-void-200">{escape.prompt}</p>

      {!done && (
        <div className="flex flex-wrap gap-2">
          {escape.actions.map((a, i) => (
            <Button
              key={a.label}
              type="button"
              size="sm"
              variant={tried.includes(i) ? "ghost" : "secondary"}
              disabled={tried.includes(i)}
              onClick={() => void attempt(i)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}

      {tried.length > 0 && (
        <ol className="space-y-2" aria-live="polite">
          {tried.map((i) => (
            <li key={i} className="border-l-2 border-void-600 pl-3 text-sm text-void-300">
              <span className="text-void-100">{escape.actions[i]!.label}.</span>{" "}
              {escape.actions[i]!.outcome}
            </li>
          ))}
        </ol>
      )}

      {!done && tried.length > 0 && (
        <button
          type="button"
          onClick={() => setStopped(true)}
          className="text-xs text-void-500 underline-offset-2 hover:text-void-300 hover:underline"
        >
          Stop trying
        </button>
      )}

      {done && (
        <p className={cn("font-serif text-lg leading-relaxed text-dawn-100", "animate-fade-in")}>
          {escape.aftermath}
        </p>
      )}
    </section>
  );
}
