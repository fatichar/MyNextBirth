"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ServingsSlider } from "@/components/impact/ServingsSlider";
import { PRODUCTS, type AgeBracket, type ProductId } from "@/content/products";
import { formatAnimals, normaliseConsumption, summariseImpact, type Consumption } from "@/lib/impact";
import { apiCheckin } from "@/lib/client-api";
import { cn } from "@/lib/utils";

type Outcome = "kept" | "mostly" | "partly" | "not_yet";

const OUTCOMES: { id: Outcome; label: string }[] = [
  { id: "kept", label: "I kept to it" },
  { id: "mostly", label: "Mostly" },
  { id: "partly", label: "Partly" },
  { id: "not_yet", label: "Not yet" },
];

type Props = {
  token: string;
  data: {
    createdAt: string;
    followupAt: string | null;
    ageBracket: AgeBracket | null;
    initial: Consumption;
    committed: Consumption;
    followup: Consumption;
  };
};

export function CheckinForm({ token, data }: Props) {
  const committed = normaliseConsumption(data.committed);
  const initial = normaliseConsumption(data.initial);
  const start = data.followupAt ? normaliseConsumption(data.followup) : committed;
  const [servings, setServings] = useState<Record<ProductId, number>>(start);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const shown = PRODUCTS.filter((p) => initial[p.id] > 0 || committed[p.id] > 0);
  const impact = summariseImpact(initial, servings, data.ageBracket);

  async function submit() {
    if (!outcome) return;
    setState("saving");
    try {
      await apiCheckin({ token, consumption: servings, outcome });
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="mx-auto max-w-xl space-y-6 text-center animate-fade-up">
        <h1 className="font-serif text-4xl">Thank you.</h1>
        <p className="text-lg text-void-300">
          {impact.released > 0.005
            ? `At this week's habits, ${formatAnimals(impact.released)} fewer animals are needed over the rest of your life, compared with where you started.`
            : "Every attempt counts. The offer stands: the field is still there whenever you want to open the gate."}
        </p>
        <Link href="/" className="text-dawn-300 underline-offset-2 hover:underline">
          Back to MyNextBirth
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-8 animate-fade-up">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/70">30-day check-in</p>
        <h1 className="font-serif text-3xl sm:text-4xl">How did it go?</h1>
        <p className="text-void-300">
          No judgement, and no account — just honest numbers. They help us learn what actually
          helps people change.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="How did it go?">
        {OUTCOMES.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setOutcome(o.id)}
            aria-pressed={outcome === o.id}
            className={cn(
              "rounded-xl border px-4 py-3 text-sm transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
              outcome === o.id
                ? "border-dawn-400/50 bg-dawn-500/10 text-void-50"
                : "border-white/10 bg-void-900/40 text-void-300 hover:text-void-100"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-center text-base text-void-100">
          In a typical week now, how many servings do you eat?
        </h2>
        <p className="text-center text-xs text-void-500">The marker shows what you planned.</p>
        {shown.map((p) => (
          <ServingsSlider
            key={p.id}
            product={p}
            value={servings[p.id]}
            reference={committed[p.id]}
            compact
            onChange={(v) => setServings((s) => ({ ...s, [p.id]: v }))}
          />
        ))}
      </section>

      <div className="flex flex-col items-center gap-2">
        <Button type="button" size="lg" disabled={!outcome || state === "saving"} onClick={() => void submit()}>
          {state === "saving" ? "Saving…" : "Send check-in"}
        </Button>
        {state === "error" && (
          <p className="text-sm text-red-300" role="alert">
            Could not save. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
