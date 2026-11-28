"use client";

import { useRef, useState } from "react";
import type { AssignedLife } from "@/lib/client-api";
import { apiExperienceEvent, apiFinalChoice } from "@/lib/client-api";
import { EarthChoiceCard } from "./EarthChoiceCard";
import { EARTH_DESCRIPTIONS, EARTH_LABELS } from "@/lib/content-types";
import { ANIMALS, PRODUCT_BY_ID, type AgeBracket } from "@/content/products";
import {
  animalsForProduct,
  formatAnimals,
  remainingYears,
  type Consumption,
} from "@/lib/impact";
import { cn } from "@/lib/utils";
import type { EarthType } from "@prisma/client";

type FinalResult = Awaited<ReturnType<typeof apiFinalChoice>>;
type AllyAnswer = "animal" | "unsure" | "consumer";

type Props = {
  journeyPublicId: string;
  assigned: AssignedLife;
  initialEarth: EarthType;
  journeyStartedAt: number;
  consumption: Consumption | null;
  ageBracket: AgeBracket | null | undefined;
  escapeAttempts: number;
  encounterSeen: boolean;
  onComplete: (result: FinalResult) => void;
};

const ALLY_OPTIONS: { id: AllyAnswer; label: string; reply: string }[] = [
  {
    id: "animal",
    label: "The animal’s",
    reply:
      "Then you already know what it is to be their ally. The person at the fence could be you — not in another life, in this one.",
  },
  {
    id: "unsure",
    label: "I’m not sure",
    reply:
      "That’s honest. Most people feel both pulls. The animal behind the fence doesn’t get to be unsure — but you do get to choose.",
  },
  {
    id: "consumer",
    label: "I understood the person eating",
    reply:
      "Thank you for being honest. Those are the reasons most of us have given. From inside the pen, did they sound like enough?",
  },
];

/** The link from the viewer's own answers to the life they were given. */
function causalLink(
  assigned: AssignedLife,
  consumption: Consumption | null,
  ageBracket: AgeBracket | null | undefined
) {
  if (!consumption) return null;
  const years = remainingYears(ageBracket);
  const rows = (assigned.products ?? [])
    .map((p) => {
      const servings = consumption[p] ?? 0;
      if (servings <= 0) return null;
      const counts = animalsForProduct(p, servings, years);
      const parts = (Object.entries(counts) as [keyof typeof ANIMALS, number][])
        .filter(([, n]) => n >= 0.01)
        .map(([kind, n]) => `${formatAnimals(n)} ${n >= 0.95 && n < 1.05 ? ANIMALS[kind].singular : ANIMALS[kind].plural}`);
      const animals = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0]!;
      return { product: PRODUCT_BY_ID[p], servings, animals };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null);
  return rows.length ? { years, rows } : null;
}

export function Reflection({
  journeyPublicId,
  assigned,
  initialEarth,
  journeyStartedAt,
  consumption,
  ageBracket,
  escapeAttempts,
  encounterSeen,
  onComplete,
}: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ally, setAlly] = useState<AllyAnswer | null>(null);
  const choiceStarted = useRef(Date.now());

  const link = causalLink(assigned, consumption, ageBracket);
  const needsAlly = encounterSeen && !ally;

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

  function answerAlly(a: AllyAnswer) {
    setAlly(a);
    void apiExperienceEvent({ journeyPublicId, type: "ALLY_ANSWERED", payload: { answer: a } });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 pb-24 animate-fade-up">
      <header className="space-y-4 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-dawn-400/70">Reflection</p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          This life did not come from nowhere.
        </h2>
        <p className="mx-auto max-w-2xl text-void-300">
          You lived: <span className="text-void-100">{assigned.title}</span>
          {initialEarth && (
            <>
              {" "}
              on <span className="text-void-100">{EARTH_LABELS[initialEarth]}</span>
            </>
          )}
          .
        </p>
      </header>

      {link && (
        <section className="mx-auto max-w-2xl space-y-3 rounded-2xl border border-dawn-500/20 bg-dawn-500/5 p-5">
          <h3 className="text-xs uppercase tracking-wider text-dawn-300">Where it came from</h3>
          {link.rows.map((r) => (
            <p key={r.product.id} className="text-void-100">
              You told us you have about{" "}
              <strong className="font-medium">
                {r.servings} {r.servings === 1 ? "serving" : "servings"} of {r.product.label.toLowerCase()}
              </strong>{" "}
              a week. Over your next {link.years} years, that is roughly{" "}
              <strong className="font-medium">{r.animals}</strong>{" "}
              — lives like the one you just lived.
            </p>
          ))}
        </section>
      )}

      {escapeAttempts > 0 && (
        <p className="mx-auto max-w-2xl text-center text-void-300">
          You tried to get out {escapeAttempts === 1 ? "once" : `${escapeAttempts} times`}. The
          animals living this life right now try too.
        </p>
      )}

      {encounterSeen && (
        <section className="mx-auto max-w-2xl space-y-4 text-center">
          <h3 className="font-serif text-2xl text-void-50">At the fence, whose side were you on?</h3>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Whose side were you on?">
            {ALLY_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => answerAlly(o.id)}
                aria-pressed={ally === o.id}
                className={cn(
                  "rounded-full border px-5 py-2.5 text-sm transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
                  ally === o.id
                    ? "border-dawn-400/60 bg-dawn-500/15 text-void-50"
                    : "border-white/15 text-void-300 hover:text-void-100"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
          {ally && (
            <p className="animate-fade-in text-void-200" aria-live="polite">
              {ALLY_OPTIONS.find((o) => o.id === ally)!.reply}
            </p>
          )}
        </section>
      )}

      {!needsAlly && (
        <section className="space-y-6 animate-fade-in">
          <p className="mx-auto max-w-2xl text-center text-void-300">
            Knowing the life you may receive, which Earth would you now choose to be born on?
          </p>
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
        </section>
      )}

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
