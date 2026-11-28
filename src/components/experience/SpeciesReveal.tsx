"use client";

import { useEffect, useState } from "react";
import type { AssignedLife } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  assigned: AssignedLife;
  onContinue: () => void;
};

const FLICKER = [
  "Human?",
  "Wild bird?",
  "Farmed animal?",
  "Companion?",
  "Aquatic life?",
  "…",
];

export function SpeciesReveal({ assigned, onContinue }: Props) {
  const [phase, setPhase] = useState<"condition" | "spinning" | "revealed">("condition");
  const [flickerIndex, setFlickerIndex] = useState(0);

  useEffect(() => {
    if (phase !== "spinning") return;
    const id = setInterval(() => {
      setFlickerIndex((i) => (i + 1) % FLICKER.length);
    }, 120);
    const done = setTimeout(() => {
      clearInterval(id);
      setPhase("revealed");
    }, 2200);
    return () => {
      clearInterval(id);
      clearTimeout(done);
    };
  }, [phase]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 text-center">
      {phase === "condition" && (
        <div className="animate-fade-up space-y-8">
          <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/80">
            One more condition
          </p>
          <h2 className="font-serif text-3xl leading-snug text-void-50 sm:text-4xl">
            You do not get to choose the species into which you will be born.
          </h2>
          <p className="text-void-300">
            Your next life is drawn from the lives that exist on the Earth you
            chose. On Existing Earth, that means the lives your own everyday
            choices help create.
          </p>
          <Button
            type="button"
            size="lg"
            onClick={() => setPhase("spinning")}
            className="mt-4"
          >
            Assign my next life
          </Button>
        </div>
      )}

      {phase === "spinning" && (
        <div className="animate-fade-in space-y-6" aria-live="polite" aria-busy="true">
          <p className="text-sm uppercase tracking-[0.25em] text-void-400">
            Assigning…
          </p>
          <p
            className={cn(
              "font-serif text-3xl text-dawn-200/90 transition-opacity sm:text-4xl",
              "motion-reduce:transition-none"
            )}
          >
            {FLICKER[flickerIndex]}
          </p>
          <p className="text-sm text-void-500">
            The outcome is determined securely on the server.
          </p>
        </div>
      )}

      {phase === "revealed" && (
        <div className="animate-fade-up space-y-6">
          <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/80">
            Your assigned life
          </p>
          <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
            {assigned.title}
          </h2>
          <p className="text-left text-void-300 leading-relaxed sm:text-center">
            {assigned.summary}
          </p>
          <dl className="grid grid-cols-1 gap-3 text-left text-sm text-void-400 sm:grid-cols-2">
            <div>
              <dt className="text-void-500">Species</dt>
              <dd className="text-void-200">{assigned.species.name}</dd>
            </div>
            {assigned.sex && assigned.sex !== "not_applicable" && (
              <div>
                <dt className="text-void-500">Sex (where relevant)</dt>
                <dd className="text-void-200 capitalize">{assigned.sex}</dd>
              </div>
            )}
            {assigned.industryOrUse && assigned.industryOrUse !== "none" && (
              <div>
                <dt className="text-void-500">Use or context</dt>
                <dd className="text-void-200">{assigned.industryOrUse}</dd>
              </div>
            )}
            {assigned.geographicHint && (
              <div>
                <dt className="text-void-500">Context</dt>
                <dd className="text-void-200">{assigned.geographicHint}</dd>
              </div>
            )}
          </dl>
          <Button type="button" size="lg" onClick={onContinue}>
            Enter this life
          </Button>
        </div>
      )}
    </div>
  );
}
