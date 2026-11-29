"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ServingsSlider } from "@/components/impact/ServingsSlider";
import { dietFromConsumption, emptyLifestyleAnswers, type LifestyleAnswers } from "@/lib/lifestyle";
import { AGE_BRACKETS, SURVEY_PRODUCTS, type AgeBracket, type ProductId } from "@/content/products";
import { cn } from "@/lib/utils";

type Props = {
  loading?: boolean;
  error?: string | null;
  onSubmit: (answers: LifestyleAnswers) => void;
};

/** One screen: four food sliders (zero = never) and an age range. */
export function LifestyleQuiz({ loading, error, onSubmit }: Props) {
  const [servings, setServings] = useState<Partial<Record<ProductId, number>>>(() =>
    Object.fromEntries(SURVEY_PRODUCTS.map((p) => [p.id, 0]))
  );
  const [age, setAge] = useState<AgeBracket | null>(null);

  function submit() {
    if (!age) return;
    const consumption = Object.fromEntries(SURVEY_PRODUCTS.map((p) => [p.id, servings[p.id] ?? 0])) as Partial<
      Record<ProductId, number>
    >;
    onSubmit({ ...emptyLifestyleAnswers(), consumption, ageBracket: age, diet: dietFromConsumption(consumption) });
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-8 px-4">
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="space-y-2 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-dawn-400/80">The life you are leaving</p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">In a normal week, I eat…</h2>
      </motion.header>

      <div className="space-y-3">
        {SURVEY_PRODUCTS.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.6 }}>
            <ServingsSlider product={p} value={servings[p.id] ?? 0} onChange={(v) => setServings((s) => ({ ...s, [p.id]: v }))} />
          </motion.div>
        ))}
      </div>

      <motion.fieldset initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }} className="space-y-3 text-center">
        <legend className="mb-3 w-full text-sm text-void-300">and I am</legend>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Age range">
          {AGE_BRACKETS.map((a) => {
            const on = age === a.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => setAge(a.id)}
                aria-pressed={on}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
                  on ? "border-dawn-400 bg-dawn-500/20 text-void-50" : "border-white/10 text-void-300 hover:border-white/30 hover:text-void-100"
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </motion.fieldset>

      <div className="flex justify-center">
        <motion.button
          type="button"
          onClick={submit}
          disabled={!age || loading}
          whileTap={{ scale: 0.97 }}
          className={cn(
            "rounded-full px-10 py-4 text-lg font-medium transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
            age ? "bg-dawn-500 text-void-950 hover:bg-dawn-400" : "cursor-not-allowed bg-white/5 text-void-500"
          )}
        >
          {loading ? "…" : age ? "Be born" : "Pick your age"}
        </motion.button>
      </div>

      {error && (
        <p className="text-center text-sm text-red-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
