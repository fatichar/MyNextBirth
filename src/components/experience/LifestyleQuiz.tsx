"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  LIFESTYLE_QUESTIONS,
  emptyLifestyleAnswers,
  isLifestyleComplete,
  type LifestyleAnswers,
  type LifestyleQuestionId,
} from "@/lib/lifestyle";
import { cn } from "@/lib/utils";

type Props = {
  loading?: boolean;
  error?: string | null;
  onSubmit: (answers: LifestyleAnswers) => void;
};

export function LifestyleQuiz({ loading, error, onSubmit }: Props) {
  const [answers, setAnswers] = useState<LifestyleAnswers>(emptyLifestyleAnswers);
  const [step, setStep] = useState(0);

  const questions = LIFESTYLE_QUESTIONS;
  const current = questions[step]!;
  const complete = isLifestyleComplete(answers);
  const progress = useMemo(
    () => Math.round(((step + 1) / questions.length) * 100),
    [step, questions.length]
  );

  function toggleMulti(id: LifestyleQuestionId, value: string) {
    setAnswers((prev) => {
      const currentVals = [...prev[id]];
      if (value === "none") {
        return { ...prev, [id]: ["none"] };
      }
      const withoutNone = currentVals.filter((v) => v !== "none");
      const next = withoutNone.includes(value)
        ? withoutNone.filter((v) => v !== value)
        : [...withoutNone, value];
      return { ...prev, [id]: next };
    });
  }

  function canAdvance(): boolean {
    return answers[current.id].length > 0;
  }

  function next() {
    if (step < questions.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    if (complete) onSubmit(answers);
  }

  function back() {
    if (step > 0) setStep((s) => s - 1);
  }

  const selected = answers[current.id];

  return (
    <div className="mx-auto max-w-xl space-y-8 px-4 animate-fade-up">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/70">
          A moment of reflection
        </p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          A few questions about everyday life
        </h2>
        <p className="text-void-400">
          There are no right or wrong answers. Take a moment with each question.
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

      <fieldset className="space-y-4 rounded-2xl border border-white/10 bg-void-900/50 p-5 sm:p-6">
        <legend className="px-1 text-base font-medium text-void-100 sm:text-lg">
          {current.prompt}
        </legend>
        {current.help && (
          <p className="text-sm text-void-500">{current.help}</p>
        )}
        <div className="space-y-2" role="group" aria-label={current.prompt}>
          {current.options.map((opt) => {
            const isOn = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleMulti(current.id, opt.value)}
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

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={back}
          disabled={step === 0 || loading}
        >
          Back
        </Button>
        <Button
          type="button"
          size="lg"
          onClick={next}
          disabled={!canAdvance() || loading || (step === questions.length - 1 && !complete)}
        >
          {loading
            ? "Continuing…"
            : step === questions.length - 1
              ? "Continue"
              : "Next"}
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
