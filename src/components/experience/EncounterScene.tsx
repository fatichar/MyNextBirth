"use client";

/**
 * The encounter: someone who cares and someone who eats the product meet near
 * you (the animal). The consumer is ordinary and friendly; their reasons are
 * the common ones people really give. The scene never mocks anyone — the
 * viewer, inside the animal's body, judges the reasons for themselves.
 */
import { useEffect, useMemo, useState } from "react";
import type { Encounter } from "@/lib/content-types";
import type { ProductId } from "@/content/products";
import type { Consumption } from "@/lib/impact";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  encounter: Encounter;
  products: ProductId[];
  consumption: Consumption | null;
  onViewed: () => void;
};

/** What the consumer is eating: the profile product the viewer eats most. */
export function pickOrder(
  encounter: Encounter,
  products: ProductId[],
  consumption: Consumption | null
): string {
  const ranked = [...products]
    .filter((p) => (consumption?.[p] ?? 0) > 0 && encounter.consumer.orders[p])
    .sort((a, b) => (consumption?.[b] ?? 0) - (consumption?.[a] ?? 0));
  const first = ranked[0];
  return first ? encounter.consumer.orders[first]! : encounter.consumer.defaultOrder;
}

type Beat =
  | { who: "setting"; text: string }
  | { who: "activist"; text: string }
  | { who: "consumer"; text: string }
  | { who: "voice" }
  | { who: "closing"; text: string };

export function EncounterScene({ encounter, products, consumption, onViewed }: Props) {
  const order = useMemo(
    () => pickOrder(encounter, products, consumption),
    [encounter, products, consumption]
  );
  const beats: Beat[] = useMemo(() => {
    const fill = (t: string) => t.replaceAll("{order}", order);
    const b: Beat[] = [
      { who: "setting", text: encounter.setting },
      { who: "activist", text: encounter.activist.arrival },
      { who: "activist", text: encounter.activist.act },
    ];
    if (encounter.activist.line) b.push({ who: "activist", text: `“${encounter.activist.line}”` });
    b.push({ who: "consumer", text: fill(encounter.consumer.arrival) });
    for (const l of encounter.consumer.lines) b.push({ who: "consumer", text: `“${fill(l.text)}”` });
    b.push({ who: "voice" });
    b.push({ who: "closing", text: fill(encounter.closing) });
    return b;
  }, [encounter, order]);

  const [shown, setShown] = useState(1);
  const [spoke, setSpoke] = useState(false);

  useEffect(() => {
    onViewed();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per mount
  }, []);

  const visible = beats.slice(0, shown);
  const last = visible[visible.length - 1];
  const waitingOnVoice = last?.who === "voice" && !spoke;
  const finished = shown >= beats.length;

  return (
    <section className="space-y-3 rounded-2xl border border-white/10 bg-void-950/60 p-5" aria-label="At the fence">
      <p className="text-xs uppercase tracking-[0.2em] text-void-500">At the fence</p>
      <ol className="space-y-3" aria-live="polite">
        {visible.map((b, i) => {
          if (b.who === "voice") {
            return (
              <li key={i} className="space-y-2">
                {!spoke ? (
                  <Button type="button" size="sm" variant="secondary" onClick={() => setSpoke(true)}>
                    {encounter.voice.label}
                  </Button>
                ) : (
                  <p className="text-sm italic text-void-300">{encounter.voice.outcome}</p>
                )}
              </li>
            );
          }
          return (
            <li
              key={i}
              className={cn(
                "animate-fade-in text-sm leading-relaxed",
                b.who === "setting" && "text-void-300",
                b.who === "activist" && "border-l-2 border-earth-vegan-light/60 pl-3 text-void-100",
                b.who === "consumer" && "border-l-2 border-void-500 pl-3 text-void-200",
                b.who === "closing" && "pt-2 font-serif text-lg text-dawn-100"
              )}
            >
              {b.text}
            </li>
          );
        })}
      </ol>
      {!finished && !waitingOnVoice && (
        <Button type="button" size="sm" variant="ghost" onClick={() => setShown((s) => s + 1)}>
          Continue
        </Button>
      )}
    </section>
  );
}
