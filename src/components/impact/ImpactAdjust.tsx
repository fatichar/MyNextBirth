"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, animate, motion } from "framer-motion";
import { ServingsSlider } from "./ServingsSlider";
import { GateField, type FieldGroup } from "./GateField";
import { AnimalIcon } from "./AnimalIcon";
import {
  ANIMALS,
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

type Props = {
  journeyPublicId: string;
  initial: Consumption;
  ageBracket: AgeBracket | null | undefined;
  journeyStartedAt: number;
  onCommitted: (result: CommitResult, committed: Consumption) => void;
};

type Servings = Record<ProductId, number>;

const PRESETS: { id: string; label: string; hint: string; apply: (s: Servings) => Servings }[] = [
  { id: "one-less", label: "One less a week", hint: "of each", apply: (s) => mapServings(s, (v) => Math.max(0, v - 1)) },
  { id: "halve", label: "Half as much", hint: "of everything", apply: (s) => mapServings(s, (v) => Math.floor(v / 2)) },
  { id: "plant-based", label: "None at all", hint: "fully plant-based", apply: (s) => mapServings(s, () => 0) },
];

function mapServings(s: Servings, f: (v: number) => number): Servings {
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, f(v)])) as Servings;
}

function sameServings(a: Servings, b: Servings): boolean {
  return (Object.keys(a) as ProductId[]).every((k) => a[k] === b[k]);
}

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

/** A number that rolls to its new value. */
function Rolling({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  useEffect(() => {
    const ctl = animate(last.current, value, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = formatAnimals(Math.max(0, v));
      },
    });
    last.current = value;
    return () => ctl.stop();
  }, [value]);
  return (
    <span ref={ref} className={className}>
      {formatAnimals(value)}
    </span>
  );
}

const WAKE = ["I wake up.", "I'm me again.", "Right now, someone is living the life I just lived."];

export function ImpactAdjust({ journeyPublicId, initial, ageBracket, journeyStartedAt, onCommitted }: Props) {
  const start = useMemo(() => normaliseConsumption(initial), [initial]);
  const [servings, setServings] = useState<Servings>(start);
  const [saving, setSaving] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tune, setTune] = useState(false);
  const [wake, setWake] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const years = remainingYears(ageBracket);

  const before = useMemo(() => animalsAffected(start, years), [start, years]);
  const now = useMemo(() => animalsAffected(servings, years), [servings, years]);
  const totalBefore = totalAnimals(before);
  const totalNow = totalAnimals(now);
  const released = Math.max(0, totalBefore - totalNow);
  const anyFood = totalBefore >= 0.01;
  const hasChange = released > 0.005;

  const groups: FieldGroup[] = useMemo(
    () =>
      ANIMAL_ORDER.filter((k) => before[k] >= 0.01).map((k) => ({
        kind: k,
        before: before[k],
        now: Math.min(now[k], before[k]),
        scale: iconScale(before[k], 40),
      })),
    [before, now]
  );

  useEffect(() => {
    void apiExperienceEvent({ journeyPublicId, type: "IMPACT_VIEWED" });
  }, [journeyPublicId]);

  // Wake-up beat: three short lines on black, then the field.
  useEffect(() => {
    if (wake >= WAKE.length) return;
    const t = setTimeout(() => setWake((w) => w + 1), reducedMotion ? 400 : wake === WAKE.length - 1 ? 3200 : 1900);
    return () => clearTimeout(t);
  }, [wake, reducedMotion]);

  async function commit(tryFor30Days: boolean, values: Servings) {
    setSaving(true);
    setError(null);
    if (tryFor30Days) setCelebrate(true);
    try {
      const [res] = await Promise.all([
        apiCommit({
          journeyPublicId,
          consumption: values,
          tryFor30Days,
          totalDurationMs: Date.now() - journeyStartedAt,
        }),
        new Promise((r) => setTimeout(r, tryFor30Days && !reducedMotion ? 2600 : 0)),
      ]);
      onCommitted(res, values);
    } catch (e) {
      setCelebrate(false);
      setError(e instanceof Error ? e.message : "Could not save");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-24 sm:px-4">
      <AnimatePresence>
        {wake < WAKE.length && (
          <motion.button
            type="button"
            key="wake"
            onClick={() => setWake(WAKE.length)}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-black px-6 text-center"
          >
            {WAKE.slice(0, wake + 1).map((l, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2 }}
                className={cn("font-serif", i < 2 ? "text-2xl text-void-200 sm:text-4xl" : "max-w-xl text-2xl text-void-50 sm:text-4xl")}
              >
                {l}
              </motion.p>
            ))}
          </motion.button>
        )}
      </AnimatePresence>

      <header className="mb-5 space-y-2 text-center">
        <h2 className="font-serif text-3xl leading-tight text-void-50 sm:text-5xl">
          {anyFood ? "They are waiting behind your fence." : "Your fence is empty."}
        </h2>
        <p className="text-sm text-void-400 sm:text-base">
          {anyFood
            ? `Every animal your plate needs for the rest of your life. About ${years} years.`
            : "You told us you eat none of these. No one is waiting."}
        </p>
      </header>

      {anyFood && (
        <>
          <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-void-950 shadow-[0_30px_120px_-40px_rgba(214,130,46,0.35)]">
            <GateField groups={groups} progress={totalBefore > 0 ? released / totalBefore : 0} celebrate={celebrate} reducedMotion={reducedMotion} />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-void-400 sm:text-xs">Behind the fence</p>
                <Rolling value={totalNow} className="font-serif text-4xl tabular-nums text-void-50 sm:text-6xl" />
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.25em] text-earth-vegan-light/80 sm:text-xs">Walking free</p>
                <Rolling
                  value={released}
                  className={cn("font-serif text-4xl tabular-nums sm:text-6xl", hasChange ? "text-earth-vegan-light" : "text-void-600")}
                />
              </div>
            </div>
          </section>

          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-void-400">
            {groups.map((g) => (
              <li key={g.kind} className="flex items-center gap-1.5">
                <AnimalIcon kind={g.kind as AnimalKind} width={22} />
                {formatAnimals(now[g.kind])} {now[g.kind] >= 0.95 && now[g.kind] < 1.05 ? ANIMALS[g.kind].singular : ANIMALS[g.kind].plural}
                {g.scale > 1 && <span className="text-void-600">· 1 icon = {g.scale}</span>}
              </li>
            ))}
            <li>
              <Link href="/method" target="_blank" className="text-void-500 underline-offset-2 hover:text-dawn-300 hover:underline">
                How we count
              </Link>
            </li>
          </ul>

          <section className="mx-auto mt-10 max-w-3xl space-y-5 text-center">
            <h3 className="font-serif text-2xl text-void-50 sm:text-3xl">Open the gate for 30 days?</h3>

            <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Choose a change">
              {PRESETS.map((preset) => {
                const target = preset.apply(start);
                const frees = totalBefore - totalAnimals(animalsAffected(target, years));
                const on = sameServings(servings, target) && frees > 0.005;
                return (
                  <motion.button
                    key={preset.id}
                    type="button"
                    disabled={saving || frees <= 0.005}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setServings(on ? start : target)}
                    aria-pressed={on}
                    className={cn(
                      "relative overflow-hidden rounded-2xl border px-5 py-5 text-left transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 disabled:opacity-40",
                      on
                        ? "border-earth-vegan-light/70 bg-earth-vegan-dark/60 shadow-[0_0_40px_-10px_rgba(155,184,168,0.6)]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/25"
                    )}
                  >
                    <span className="block font-serif text-xl text-void-50">{preset.label}</span>
                    <span className="block text-xs text-void-400">{preset.hint}</span>
                    <span className={cn("mt-3 block font-serif text-3xl tabular-nums", on ? "text-earth-vegan-light" : "text-void-200")}>
                      {formatAnimals(frees)}
                    </span>
                    <span className="block text-xs text-void-400">walk free</span>
                  </motion.button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setTune((v) => !v)}
              aria-expanded={tune}
              className="text-sm text-void-400 underline-offset-4 hover:text-void-100 hover:underline"
            >
              {tune ? "Hide" : "Or choose food by food"}
            </button>
            <AnimatePresence initial={false}>
              {tune && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-3 pt-1 text-left sm:grid-cols-2">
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
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col items-center gap-3 pt-4">
              <motion.button
                type="button"
                disabled={saving || !hasChange}
                onClick={() => void commit(true, servings)}
                animate={hasChange && !saving && !reducedMotion ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                transition={{ duration: 1.8, repeat: hasChange ? Infinity : 0 }}
                className={cn(
                  "rounded-full px-10 py-4 text-lg font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 focus-visible:ring-offset-2 focus-visible:ring-offset-void-950",
                  hasChange ? "bg-earth-vegan-light text-void-950 hover:bg-[#b5d1c1]" : "cursor-not-allowed bg-white/5 text-void-500"
                )}
              >
                {celebrate ? "Opening the gate…" : hasChange ? `Open the gate for ${formatAnimals(released)}` : "Pick a change above"}
              </motion.button>
              {hasChange && !saving && <p className="text-xs text-void-500">I&apos;ll try it for 30 days. We&apos;ll check in after.</p>}
              <button
                type="button"
                disabled={saving}
                onClick={() => void commit(false, start)}
                className="text-sm text-void-500 hover:text-void-300 disabled:opacity-40"
              >
                Not now
              </button>
            </div>
          </section>
        </>
      )}

      {!anyFood && (
        <div className="flex justify-center pt-6">
          <button
            type="button"
            disabled={saving}
            onClick={() => void commit(false, servings)}
            className="rounded-full bg-dawn-500 px-8 py-3 text-void-950 hover:bg-dawn-400"
          >
            {saving ? "Saving…" : "Continue"}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-4 text-center text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
