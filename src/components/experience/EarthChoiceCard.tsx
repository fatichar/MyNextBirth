"use client";

import { cn } from "@/lib/utils";
import type { EarthType } from "@prisma/client";

type Props = {
  earth: EarthType;
  title: string;
  description: string;
  selected?: boolean;
  disabled?: boolean;
  onSelect: () => void;
};

export function EarthChoiceCard({
  earth,
  title,
  description,
  selected,
  disabled,
  onSelect,
}: Props) {
  const isExisting = earth === "EXISTING";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full flex-col rounded-3xl border p-6 text-left transition-all duration-500 sm:p-8",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 focus-visible:ring-offset-2 focus-visible:ring-offset-void-950",
        "disabled:cursor-wait disabled:opacity-70",
        isExisting
          ? "border-earth-existing-light/25 bg-gradient-to-b from-earth-existing-dark/40 to-void-950/80 hover:border-earth-existing-light/50"
          : "border-earth-vegan-light/25 bg-gradient-to-b from-earth-vegan-dark/40 to-void-950/80 hover:border-earth-vegan-light/50",
        selected && "ring-2 ring-dawn-400/60"
      )}
    >
      <div
        className={cn(
          "mb-5 h-28 w-full rounded-2xl opacity-80 transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transform-none",
          isExisting
            ? "bg-[radial-gradient(ellipse_at_30%_40%,#8b9bb4_0%,#2a3444_45%,#0c0a14_100%)]"
            : "bg-[radial-gradient(ellipse_at_60%_50%,#9bb8a8_0%,#2a4438_45%,#0c0a14_100%)]"
        )}
        aria-hidden="true"
      />
      <h3 className="font-serif text-2xl text-void-50 sm:text-3xl">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-void-300 sm:text-base">
        {description}
      </p>
      <span className="mt-6 text-sm font-medium text-dawn-300/90">
        Choose this Earth
      </span>
    </button>
  );
}
