"use client";

import { useRef, useState } from "react";
import type { AssignedLife } from "@/lib/client-api";
import { apiFinalChoice } from "@/lib/client-api";
import { EarthChoiceCard } from "./EarthChoiceCard";
import { EARTH_DESCRIPTIONS, EARTH_LABELS } from "@/lib/content-types";
import type { EarthType } from "@prisma/client";

type FinalResult = Awaited<ReturnType<typeof apiFinalChoice>>;

type Props = {
  journeyPublicId: string;
  assigned: AssignedLife;
  initialEarth: EarthType;
  journeyStartedAt: number;
  onComplete: (result: FinalResult) => void;
};

export function Reflection({
  journeyPublicId,
  assigned,
  initialEarth,
  journeyStartedAt,
  onComplete,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choiceStarted = useRef(Date.now());

  async function choose(earth: EarthType) {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFinalChoice({
        journeyPublicId,
        earth,
        timeToChooseMs: Date.now() - choiceStarted.current,
        totalDurationMs: Date.now() - journeyStartedAt,
      });
      onComplete(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 pb-24">
      <header className="space-y-4 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-dawn-400/70">
          Reflection
        </p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          Before choosing, did you imagine that you might be born into this life?
        </h2>
        <p className="mx-auto max-w-2xl text-void-300">
          You were assigned:{" "}
          <span className="text-void-100">{assigned.title}</span>
          {initialEarth && (
            <>
              {" "}
              on the{" "}
              <span className="text-void-100">{EARTH_LABELS[initialEarth]}</span>
            </>
          )}
          .
        </p>
        <p className="mx-auto max-w-2xl text-void-300">
          Knowing the life you may receive, which Earth would you now choose?
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <EarthChoiceCard
          earth="EXISTING"
          title={EARTH_LABELS.EXISTING}
          description={EARTH_DESCRIPTIONS.EXISTING}
          disabled={submitting}
          onSelect={() => void choose("EXISTING")}
        />
        <EarthChoiceCard
          earth="VEGAN"
          title={EARTH_LABELS.VEGAN}
          description={EARTH_DESCRIPTIONS.VEGAN}
          disabled={submitting}
          onSelect={() => void choose("VEGAN")}
        />
      </div>

      {error && (
        <p className="text-center text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
      {submitting && (
        <p className="text-center text-sm text-void-400" aria-live="polite">
          Saving your choice…
        </p>
      )}
    </div>
  );
}
