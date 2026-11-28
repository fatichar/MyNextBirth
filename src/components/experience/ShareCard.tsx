"use client";

import { forwardRef, useState } from "react";
import { Button } from "@/components/ui/Button";

type Props = {
  initialEarth: string;
  finalEarth: string;
  lifeTitle: string;
  changed: boolean;
};

/**
 * Shareable result card without unique tracking identifiers.
 */
export const ShareCard = forwardRef<HTMLDivElement, Props>(
  function ShareCard({ initialEarth, finalEarth, lifeTitle, changed }, ref) {
    const [copied, setCopied] = useState(false);

    const text = [
      "MyNextBirth — a thought experiment",
      `I first chose: ${initialEarth}`,
      `I was assigned: ${lifeTitle}`,
      `I finally chose: ${finalEarth}`,
      changed ? "My choice changed after the experience." : "I retained my original choice.",
      "https://mynextbirth.org",
    ].join("\n");

    async function copy() {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }

    return (
      <div className="space-y-4">
        <div
          ref={ref}
          className="rounded-3xl border border-white/15 bg-gradient-to-br from-void-800/90 to-void-950 p-8 text-center shadow-xl"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-dawn-400/80">
            MyNextBirth
          </p>
          <p className="mt-4 font-serif text-2xl text-void-50">{lifeTitle}</p>
          <div className="mt-6 grid gap-3 text-sm text-void-300 sm:grid-cols-2">
            <p>
              First choice
              <br />
              <span className="text-void-100">{initialEarth}</span>
            </p>
            <p>
              Final choice
              <br />
              <span className="text-void-100">{finalEarth}</span>
            </p>
          </div>
          <p className="mt-6 text-sm text-dawn-200/80">
            {changed
              ? "Choice changed after seeing an assigned life"
              : "Original choice retained"}
          </p>
          <p className="mt-4 text-xs text-void-500">
            An anonymous ethical thought experiment — no personal data on this card.
          </p>
        </div>
        <div className="flex justify-center">
          <Button type="button" variant="secondary" size="sm" onClick={() => void copy()}>
            {copied ? "Copied" : "Copy share text"}
          </Button>
        </div>
      </div>
    );
  }
);
