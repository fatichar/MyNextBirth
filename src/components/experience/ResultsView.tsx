"use client";

import { useRef } from "react";
import Link from "next/link";
import type { apiFinalChoice } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { EARTH_LABELS } from "@/lib/content-types";
import { formatPercent } from "@/lib/utils";
import { ShareCard } from "./ShareCard";

type FinalResult = Awaited<ReturnType<typeof apiFinalChoice>>;

type Props = {
  result: FinalResult;
  onRestart: () => void;
};

function Bar({
  label,
  pct,
  tone,
}: {
  label: string;
  pct: number;
  tone: "existing" | "vegan";
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm text-void-300">
        <span>{label}</span>
        <span>{formatPercent(pct, 0)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={
            tone === "existing"
              ? "h-full rounded-full bg-earth-existing-light/70"
              : "h-full rounded-full bg-earth-vegan-light/70"
          }
          style={{ width: `${Math.round(pct * 100)}%` }}
          role="presentation"
        />
      </div>
    </div>
  );
}

export function ResultsView({ result, onRestart }: Props) {
  const { result: r, aggregates } = result;
  const cardRef = useRef<HTMLDivElement>(null);

  const initialLabel =
    EARTH_LABELS[r.initialEarth as keyof typeof EARTH_LABELS] ?? r.initialEarth;
  const finalLabel =
    EARTH_LABELS[r.finalEarth as keyof typeof EARTH_LABELS] ?? r.finalEarth;

  return (
    <div className="mx-auto max-w-3xl space-y-12 px-4 pb-28">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-dawn-400/70">
          Your journey
        </p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          What you chose — and what you were assigned
        </h2>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-void-900/50 p-5">
          <h3 className="text-xs uppercase tracking-wider text-void-500">
            Original Earth choice
          </h3>
          <p className="mt-2 font-serif text-xl text-void-50">{initialLabel}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-void-900/50 p-5">
          <h3 className="text-xs uppercase tracking-wider text-void-500">
            Final Earth choice
          </h3>
          <p className="mt-2 font-serif text-xl text-void-50">{finalLabel}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-void-900/50 p-5 sm:col-span-2">
          <h3 className="text-xs uppercase tracking-wider text-void-500">
            Assigned life
          </h3>
          <p className="mt-2 font-serif text-xl text-void-50">
            {r.assigned?.title ?? "—"}
          </p>
          {r.assigned?.summary && (
            <p className="mt-2 text-sm text-void-400">{r.assigned.summary}</p>
          )}
        </div>
        <div className="rounded-2xl border border-dawn-500/20 bg-dawn-500/5 p-5 sm:col-span-2">
          <p className="text-void-100">
            {r.choiceChanged
              ? "You chose a different Earth after experiencing an assigned life."
              : "You kept your original Earth choice after experiencing an assigned life."}
          </p>
        </div>
      </section>

      <ShareCard
        ref={cardRef}
        initialEarth={initialLabel}
        finalEarth={finalLabel}
        lifeTitle={r.assigned?.title ?? "An assigned life"}
        changed={Boolean(r.choiceChanged)}
      />

      <section className="space-y-6 rounded-3xl border border-white/10 bg-void-900/40 p-6 sm:p-8">
        <h3 className="font-serif text-2xl text-void-50">
          What others have chosen
        </h3>
        <p className="text-sm text-void-400">
          Anonymous aggregates from completed journeys. Individual visitors are
          not identifiable.
        </p>

        <div className="space-y-4">
          <h4 className="text-sm font-medium text-void-200">Initial choices</h4>
          <Bar
            label="Existing Earth"
            pct={aggregates.initialChoice.existingPct}
            tone="existing"
          />
          <Bar
            label="Vegan Earth"
            pct={aggregates.initialChoice.veganPct}
            tone="vegan"
          />
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-medium text-void-200">Final choices</h4>
          <Bar
            label="Existing Earth"
            pct={aggregates.finalChoice.existingPct}
            tone="existing"
          />
          <Bar
            label="Vegan Earth"
            pct={aggregates.finalChoice.veganPct}
            tone="vegan"
          />
        </div>

        <ul className="space-y-2 text-sm text-void-300">
          <li>
            Retained original choice:{" "}
            {formatPercent(aggregates.movement.retainedPct, 0)}
          </li>
          <li>
            Moved from Existing → Vegan:{" "}
            {formatPercent(aggregates.movement.existingToVeganPct, 0)}
          </li>
          <li>
            Moved from Vegan → Existing:{" "}
            {formatPercent(aggregates.movement.veganToExistingPct, 0)}
          </li>
          <li>
            Completed journeys in sample: {aggregates.totals.journeysCompleted}
          </li>
        </ul>

        <p className="text-xs leading-relaxed text-void-500">
          {aggregates.disclaimer}
        </p>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="secondary" onClick={onRestart}>
          Begin again
        </Button>
        <Link
          href="/privacy"
          className="inline-flex items-center justify-center rounded-full px-6 py-3 text-base text-void-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
        >
          Privacy
        </Link>
        <Link
          href="/about"
          className="inline-flex items-center justify-center rounded-full px-6 py-3 text-base text-void-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
        >
          About
        </Link>
      </div>
    </div>
  );
}
