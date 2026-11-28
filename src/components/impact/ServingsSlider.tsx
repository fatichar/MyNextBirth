"use client";

import type { Product } from "@/content/products";
import { cn } from "@/lib/utils";

type Props = {
  product: Product;
  value: number | null;
  onChange: (v: number) => void;
  /** Earlier answer shown as a marker (impact screen). */
  reference?: number;
  compact?: boolean;
};

/**
 * Weekly servings slider. `value === null` means untouched: the viewer must
 * move it (or tap "None") so no default anchors the answer.
 */
export function ServingsSlider({ product, value, onChange, reference, compact }: Props) {
  const id = `servings-${product.id}`;
  const untouched = value === null;
  const v = value ?? 0;
  const changed = reference !== undefined && value !== null && value !== reference;

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3",
        untouched ? "border-dawn-400/30 bg-dawn-500/5" : "border-white/10 bg-void-950/40"
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-void-100">
          {product.label}
        </label>
        <output htmlFor={id} className="text-sm tabular-nums text-void-200" aria-live="polite">
          {untouched ? (
            <span className="text-dawn-300">Move to answer</span>
          ) : (
            <>
              {v} {v === 1 ? "serving" : "servings"} / week
              {changed && (
                <span className={cn("ml-2 text-xs", v < reference! ? "text-earth-vegan-light" : "text-dawn-300")}>
                  (was {reference})
                </span>
              )}
            </>
          )}
        </output>
      </div>
      {!compact && <p className="mt-0.5 text-xs text-void-500">{product.servingHint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <div className="relative flex-1">
          <input
            id={id}
            type="range"
            min={0}
            max={product.max}
            step={1}
            value={v}
            onChange={(e) => onChange(Number(e.target.value))}
            onPointerDown={() => untouched && onChange(v)}
            className={cn(
              "h-2 w-full cursor-pointer appearance-none rounded-full bg-void-800 accent-dawn-400",
              untouched && "opacity-60"
            )}
            aria-valuetext={untouched ? "Not answered" : `${v} servings per week`}
          />
          {reference !== undefined && product.max > 0 && (
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-2.5 h-2 w-0.5 rounded bg-void-400"
              style={{ left: `calc(${(reference / product.max) * 100}% - 1px)` }}
              title="Your earlier answer"
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => onChange(0)}
          className={cn(
            "shrink-0 rounded-full border px-3 py-1 text-xs transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
            value === 0
              ? "border-earth-vegan-light/60 bg-earth-vegan-dark/60 text-void-50"
              : "border-white/15 text-void-300 hover:text-void-100"
          )}
          aria-pressed={value === 0}
          aria-label={`None — I don't eat ${product.label.toLowerCase()}`}
        >
          None
        </button>
      </div>
    </div>
  );
}
