"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ServingsSlider } from "./ServingsSlider";
import type { FieldGroupInput } from "./AnimalField";
import {
  ANIMAL_ORDER,
  PRODUCTS,
  type AgeBracket,
  type AnimalKind,
  type ProductId,
} from "@/content/products";
import {
  animalsAffected,
  formatAnimals,
  iconScale,
  normaliseConsumption,
  remainingYears,
  totalAnimals,
  type Consumption,
} from "@/lib/impact";
import { apiCommit, apiExperienceEvent, type CommitResult } from "@/lib/client-api";
import { cn } from "@/lib/utils";

const AnimalField = dynamic(() => import("./AnimalField").then((m) => m.AnimalField), {
  ssr: false,
  loading: () => <div className="h-40 animate-pulse rounded-2xl bg-white/5" />,
});

type Props = {
  journeyPublicId: string;
  initial: Consumption;
  ageBracket: AgeBracket | null | undefined;
  onCommitted: (result: CommitResult, committed: Consumption) => void;
};

function usePrefersReducedMotion() {
  const [rm, setRm] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setRm(mq.matches);
    const on = () => setRm(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return rm;
}

export function ImpactAdjust({ journeyPublicId, initial, ageBracket, onCommitted }: Props) {
  const start = useMemo(() => normaliseConsumption(initial), [initial]);
  const [servings, setServings] = useState<Record<ProductId, number>>(start);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const years = remainingYears(ageBracket);

  const before = useMemo(() => animalsAffected(start, years), [start, years]);
  const now = useMemo(() => animalsAffected(servings, years), [servings, years]);
  const totalBefore = totalAnimals(before);
  const totalNow = totalAnimals(now);
  const released = totalBefore - totalNow;

  // Animals per icon is fixed per group the first time it appears, so icons never rescale.
  const scales = useRef(new Map<AnimalKind, number>());
  const groups: FieldGroupInput[] = ANIMAL_ORDER.filter(
    (k) => before[k] >= 0.01 || now[k] >= 0.01
  ).map((k) => {
    if (!scales.current.has(k)) scales.current.set(k, iconScale(Math.max(before[k], now[k])));
    return { kind: k, count: now[k], scale: scales.current.get(k)! };
  });

  useEffect(() => {
    void apiExperienceEvent({ journeyPublicId, type: "IMPACT_VIEWED" });
  }, [journeyPublicId]);

  async function commit(tryFor30Days: boolean, values: Record<ProductId, number>) {
    setSaving(true);
    setError(null);
    try {
      const res = await apiCommit({ journeyPublicId, consumption: values, tryFor30Days });
      onCommitted(res, values);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
      setSaving(false);
    }
  }

  const anyFood = totalBefore >= 0.01;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 pb-24 animate-fade-up">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/70">
          The life you are still in
        </p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          {anyFood ? "These lives are still ahead." : "No one is waiting behind this fence."}
        </h2>
        <p className="mx-auto max-w-xl text-void-300">
          {anyFood ? (
            <>
              Before you were born, you told us what you eat in a week. Over your remaining
              ~{years} years, that adds up to these animals. Each one would live a life like
              the one you just lived.
            </>
          ) : (
            <>
              You told us you eat no animal products. Over your remaining ~{years} years, the
              field stays empty. You can still invite someone else to see theirs.
            </>
          )}
        </p>
      </header>

      {anyFood && (
        <section className="space-y-4 rounded-3xl border border-white/10 bg-void-900/50 p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-void-500">Animals in your field</p>
              <p className="font-serif text-4xl tabular-nums text-void-50">{formatAnimals(totalNow)}</p>
            </div>
            <p
              className={cn(
                "rounded-full px-4 py-1.5 text-sm tabular-nums",
                released > 0.005
                  ? "bg-earth-vegan-dark/70 text-earth-vegan-light"
                  : released < -0.005
                    ? "bg-dawn-900/40 text-dawn-200"
                    : "bg-white/5 text-void-400"
              )}
              aria-live="polite"
            >
              {released > 0.005
                ? `${formatAnimals(released)} released`
                : released < -0.005
                  ? `${formatAnimals(-released)} more`
                  : "Move a slider below"}
            </p>
          </div>
          <AnimalField groups={groups} reducedMotion={reducedMotion} />
          <p className="text-xs text-void-500">
            Open ground on the right: animals you release walk out through the gate.{" "}
            <Link href="/method" target="_blank" className="text-dawn-300 underline-offset-2 hover:underline">
              How we calculate
            </Link>
          </p>
        </section>
      )}

      {anyFood && (
        <section className="space-y-3">
          <h3 className="text-center font-serif text-2xl text-void-50">
            Would you change anything?
          </h3>
          <p className="text-center text-sm text-void-400">
            Even one serving less a week sets animals free. The marker shows your earlier answer.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRODUCTS.filter((p) => start[p.id] > 0).map((p) => (
              <ServingsSlider
                key={p.id}
                product={p}
                value={servings[p.id]}
                reference={start[p.id]}
                compact
                onChange={(v) => setServings((s) => ({ ...s, [p.id]: v }))}
              />
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-col items-center gap-3">
        {released > 0.005 ? (
          <>
            <Button type="button" size="lg" disabled={saving} onClick={() => void commit(true, servings)}>
              {saving ? "Saving…" : "I’ll try this for 30 days"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={() => void commit(false, start)}
            >
              Not now — keep my habits
            </Button>
          </>
        ) : (
          <Button type="button" size="lg" disabled={saving} onClick={() => void commit(false, servings)}>
            {saving ? "Saving…" : "Continue"}
          </Button>
        )}
        {error && (
          <p className="text-sm text-red-300" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
