"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ServingsSlider } from "@/components/impact/ServingsSlider";
import {
  LIFESTYLE_QUESTIONS,
  dietFromConsumption,
  emptyLifestyleAnswers,
  isLifestyleComplete,
  type LifestyleAnswers,
  type LifestyleQuestionId,
} from "@/lib/lifestyle";
import { AGE_BRACKETS, PRODUCTS, type AgeBracket, type ProductId } from "@/content/products";
import { cn } from "@/lib/utils";

type Props = {
  loading?: boolean;
  error?: string | null;
  onSubmit: (answers: LifestyleAnswers) => void;
};

type Step = "food" | "age" | LifestyleQuestionId;

const STEPS: Step[] = ["food", "age", ...LIFESTYLE_QUESTIONS.map((q) => q.id)];

export function LifestyleQuiz({ loading, error, onSubmit }: Props) {
  const [answers, setAnswers] = useState<LifestyleAnswers>(emptyLifestyleAnswers);
  /** null = slider not touched yet */
  const [servings, setServings] = useState<Record<ProductId, number | null>>(
    () => Object.fromEntries(PRODUCTS.map((p) => [p.id, null])) as Record<ProductId, number | null>
  );
  const [stepIndex, setStepIndex] = useState(0);

  const step = STEPS[stepIndex]!;
  const isLast = stepIndex === STEPS.length - 1;
  const progress = useMemo(
    () => Math.round(((stepIndex + 1) / STEPS.length) * 100),
    [stepIndex]
  );

  const allTouched = PRODUCTS.every((p) => servings[p.id] !== null);
  const untouchedCount = PRODUCTS.filter((p) => servings[p.id] === null).length;

  function setServing(id: ProductId, v: number) {
    setServings((prev) => ({ ...prev, [id]: v }));
  }

  function finalAnswers(): LifestyleAnswers {
    const consumption = Object.fromEntries(
      PRODUCTS.map((p) => [p.id, servings[p.id] ?? 0])
    ) as Record<ProductId, number>;
    return { ...answers, consumption, diet: dietFromConsumption(consumption) };
  }

  function toggleMulti(id: LifestyleQuestionId, value: string) {
    setAnswers((prev) => {
      const currentVals = [...prev[id]];
      if (value === "none") return { ...prev, [id]: ["none"] };
      const withoutNone = currentVals.filter((v) => v !== "none");
      const next = withoutNone.includes(value)
        ? withoutNone.filter((v) => v !== value)
        : [...withoutNone, value];
      return { ...prev, [id]: next };
    });
  }

  function canAdvance(): boolean {
    if (step === "food") return allTouched;
    if (step === "age") return Boolean(answers.ageBracket);
    return answers[step].length > 0;
  }

  function next() {
    if (!isLast) {
      setStepIndex((s) => s + 1);
      return;
    }
    const final = finalAnswers();
    if (isLifestyleComplete(final)) onSubmit(final);
  }

  function back() {
    if (stepIndex > 0) setStepIndex((s) => s - 1);
  }

  const question = LIFESTYLE_QUESTIONS.find((q) => q.id === step);

  return (
    <div className="mx-auto w-full max-w-xl space-y-8 px-4 animate-fade-up">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/70">
          The life you are leaving
        </p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          A few questions about everyday life
        </h2>
        <p className="text-void-400">
          Answer for a typical week. There are no right or wrong answers — only honest ones.
        </p>
      </header>

      <div
        className="h-1 overflow-hidden rounded-full bg-void-800"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Questionnaire progress"
      >
        <div
          className="h-full bg-dawn-500/80 transition-all duration-300 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {step === "food" && (
        <fieldset className="space-y-3 rounded-2xl border border-white/10 bg-void-900/50 p-4 sm:p-6">
          <legend className="px-1 text-base font-medium text-void-100 sm:text-lg">
            In a typical week, how many servings of each do you eat?
          </legend>
          <p className="text-sm text-void-500">
            Move every slider, or tap “None”. Include food eaten out and in ready meals.
          </p>
          {PRODUCTS.map((p) => (
            <ServingsSlider
              key={p.id}
              product={p}
              value={servings[p.id]}
              onChange={(v) => setServing(p.id, v)}
            />
          ))}
          {!allTouched && (
            <p className="text-xs text-dawn-300" aria-live="polite">
              {untouchedCount} left to answer
            </p>
          )}
        </fieldset>
      )}

      {step === "age" && (
        <fieldset className="space-y-4 rounded-2xl border border-white/10 bg-void-900/50 p-5 sm:p-6">
          <legend className="px-1 text-base font-medium text-void-100 sm:text-lg">
            How old are you?
          </legend>
          <p className="text-sm text-void-500">
            Only used to estimate the years ahead of you. Stored as a range, never exactly.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Age range">
            {AGE_BRACKETS.map((a) => {
              const on = answers.ageBracket === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, ageBracket: a.id as AgeBracket }))}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-sm transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
                    on
                      ? "border-dawn-400/50 bg-dawn-500/10 text-void-50"
                      : "border-white/10 bg-void-950/40 text-void-300 hover:border-white/20 hover:text-void-100"
                  )}
                  aria-pressed={on}
                >
                  {a.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {question && (
        <fieldset className="space-y-4 rounded-2xl border border-white/10 bg-void-900/50 p-5 sm:p-6">
          <legend className="px-1 text-base font-medium text-void-100 sm:text-lg">
            {question.prompt}
          </legend>
          {question.help && <p className="text-sm text-void-500">{question.help}</p>}
          <div className="space-y-2" role="group" aria-label={question.prompt}>
            {question.options.map((opt) => {
              const isOn = answers[question.id].includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleMulti(question.id, opt.value)}
                  className={cn(
                    "w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
                    isOn
                      ? "border-dawn-400/50 bg-dawn-500/10 text-void-50"
                      : "border-white/10 bg-void-950/40 text-void-300 hover:border-white/20 hover:text-void-100"
                  )}
                  aria-pressed={isOn}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" onClick={back} disabled={stepIndex === 0 || loading}>
          Back
        </Button>
        <Button type="button" size="lg" onClick={next} disabled={!canAdvance() || loading}>
          {loading ? "Continuing…" : isLast ? "Continue" : "Next"}
        </Button>
      </div>

      {error && (
        <p className="text-center text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
