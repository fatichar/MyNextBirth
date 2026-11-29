"use client";

import type { CSSProperties } from "react";
import type { Product, ProductId, AnimalKind } from "@/content/products";
import { AnimalIcon } from "./AnimalIcon";
import { cn } from "@/lib/utils";

/** The animal behind each food, shown next to its slider. */
const ANIMAL_FOR: Record<ProductId, AnimalKind> = {
  dairy: "dairyCow",
  chicken: "broiler",
  lamb: "sheep",
  fish: "fish",
  eggs: "hen",
  pork: "pig",
  beef: "beefCattle",
  shrimp: "shrimp",
};

type Props = {
  product: Product;
  value: number;
  onChange: (v: number) => void;
  /** Earlier answer shown as a marker (impact screen). */
  reference?: number;
  compact?: boolean;
};

/** Weekly servings slider. Zero means "none" — there is no separate button. */
export function ServingsSlider({ product, value, onChange, reference, compact }: Props) {
  const id = `servings-${product.id}`;
  const changed = reference !== undefined && value !== reference;
  const fill = product.max > 0 ? (value / product.max) * 100 : 0;

  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/[0.03] px-4", compact ? "py-3" : "py-4")}>
      <div className="flex items-center gap-3">
        <AnimalIcon kind={ANIMAL_FOR[product.id]} width={compact ? 34 : 46} className={cn("shrink-0 transition-opacity", value === 0 && "opacity-40")} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={id} className="truncate text-base font-medium text-void-50">
              {product.label}
            </label>
            <output htmlFor={id} className="shrink-0 text-sm tabular-nums" aria-live="polite">
              {value === 0 ? (
                <span className="text-void-500">Never</span>
              ) : (
                <span className="text-dawn-200">
                  <span className="font-serif text-xl">{value}</span> / week
                </span>
              )}
              {changed && (
                <span className={cn("ml-2 text-xs", value < reference! ? "text-earth-vegan-light" : "text-dawn-300")}>
                  was {reference}
                </span>
              )}
            </output>
          </div>
          {!compact && <p className="text-xs text-void-500">{product.servingHint}</p>}
        </div>
      </div>
      <div className="relative mt-3">
        <input
          id={id}
          type="range"
          min={0}
          max={product.max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="range-fill w-full"
          style={{ "--fill": `${fill}%` } as CSSProperties}
          aria-valuetext={value === 0 ? "Never" : `${value} servings per week`}
        />
        {reference !== undefined && product.max > 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-2 h-2 w-0.5 rounded bg-void-300"
            style={{ left: `calc(${(reference / product.max) * 100}% - 1px)` }}
            title="Your earlier answer"
          />
        )}
      </div>
    </div>
  );
}
