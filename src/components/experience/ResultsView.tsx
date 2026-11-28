"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { apiFinalChoice, CommitResult } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { ShareActions } from "@/components/share/ShareActions";
import { EARTH_LABELS } from "@/lib/content-types";
import { formatPercent } from "@/lib/utils";
import { formatAnimals, reductions, type Consumption } from "@/lib/impact";
import { PRODUCT_BY_ID } from "@/content/products";
import { getVariant } from "@/content/experiments";
import { buildIcs, downloadIcs } from "@/lib/ics";

type FinalResult = Awaited<ReturnType<typeof apiFinalChoice>>;

type Props = {
  result: FinalResult | null;
  commit: CommitResult | null;
  initial: Consumption | null;
  committed: Consumption | null;
  contentVariant: string | null;
  onRestart: () => void;
};

function Bar({ label, pct, tone }: { label: string; pct: number; tone: "existing" | "vegan" }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm text-void-300">
        <span>{label}</span>
        <span>{formatPercent(pct, 0)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={
            tone === "existing"
              ? "h-full rounded-full bg-earth-existing-light/70"
              : "h-full rounded-full bg-earth-vegan-light/70"
          }
          style={{ width: `${Math.round(pct * 100)}%` }}
          role="presentation"
        />
      </div>
    </div>
  );
}

function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

export function ResultsView({ result, commit, initial, committed, contentVariant, onRestart }: Props) {
  const origin = useOrigin();
  const released = commit?.released ?? 0;
  const reduced = released > 0.005;
  const variant = getVariant(contentVariant);
  const changes = reductions(initial, committed);

  const shareUrl = reduced && commit ? `${origin}/s/${commit.shareToken}` : `${origin}/`;
  const shareText = reduced
    ? variant.shareText.replace("{n}", formatAnimals(released))
    : "Before you are born, you choose the Earth you’ll be born on. Then you live the life you’re given. What would your next birth be?";
  const checkinUrl = commit ? `${origin}/checkin/${commit.checkinToken}` : "";
  const [checkinCopied, setCheckinCopied] = useState(false);

  function addToCalendar() {
    if (!commit) return;
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + 30);
    downloadIcs(
      "mynextbirth-checkin.ics",
      buildIcs({
        uid: commit.checkinToken,
        date,
        title: "MyNextBirth: 30-day check-in",
        description: "How did your 30 days go? It takes a minute, and it's anonymous.",
        url: checkinUrl,
      })
    );
  }

  async function copyCheckin() {
    try {
      await navigator.clipboard.writeText(checkinUrl);
      setCheckinCopied(true);
      setTimeout(() => setCheckinCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  const r = result?.result;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-12 px-4 pb-28 animate-fade-up">
      <header className="space-y-4 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-dawn-400/70">After this life</p>
        <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
          {reduced
            ? `You opened the gate for ${formatAnimals(released)} animals.`
            : "Thank you for living this life."}
        </h2>
        {reduced && changes.length > 0 && (
          <ul className="mx-auto max-w-md space-y-1 text-sm text-void-300">
            {changes.map((c) => (
              <li key={c.product}>
                {PRODUCT_BY_ID[c.product].label}: {c.from} → {c.to} servings a week
              </li>
            ))}
          </ul>
        )}
      </header>

      <section className="space-y-5 rounded-3xl border border-white/10 bg-void-900/50 p-6 text-center sm:p-8">
        <h3 className="font-serif text-2xl text-void-50">
          {reduced ? "Say it out loud" : "Invite someone"}
        </h3>
        <p className="mx-auto max-w-lg text-sm text-void-400">
          {reduced
            ? "People who share a commitment are more likely to keep it. Your link shows only the number of animals — nothing about you."
            : "Send this to someone who has never imagined their next birth."}
        </p>
        {reduced && commit && (
          // eslint-disable-next-line @next/next/no-img-element -- server-rendered PNG card
          <img
            src={`/api/share/${commit.shareToken}/card`}
            alt={`Share card: I just released ${formatAnimals(released)} animals from my next lives.`}
            className="mx-auto w-full max-w-md rounded-2xl border border-white/10"
            width={1200}
            height={630}
          />
        )}
        {origin && (
          <ShareActions
            title="MyNextBirth"
            text={shareText}
            url={shareUrl}
            imageUrl={reduced && commit ? `/api/share/${commit.shareToken}/card` : "/api/share/invite/card"}
            token={reduced ? commit?.shareToken : undefined}
            primaryLabel={reduced ? "Share my commitment" : "Share"}
          />
        )}
      </section>

      {commit?.tryFor30Days && (
        <section className="space-y-4 rounded-3xl border border-earth-vegan-light/20 bg-earth-vegan-dark/20 p-6 sm:p-8">
          <h3 className="font-serif text-2xl text-void-50">Check in with yourself in 30 days</h3>
          <p className="text-sm text-void-300">
            We have no account and no email for you — so this link is how you come back. Keep it
            private: anyone with it can submit your check-in.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={addToCalendar}>
              Add a reminder to my calendar
            </Button>
            <Button type="button" variant="ghost" onClick={() => void copyCheckin()}>
              {checkinCopied ? "Check-in link copied" : "Copy check-in link"}
            </Button>
          </div>
        </section>
      )}

      {result?.impactTotals && result.impactTotals.commitmentsWithReduction > 0 && (
        <p className="text-center text-void-300">
          So far, {result.impactTotals.commitmentsWithReduction.toLocaleString("en")}{" "}
          {result.impactTotals.commitmentsWithReduction === 1 ? "visitor has" : "visitors have"} opened
          the gate for{" "}
          <span className="text-earth-vegan-light">
            {formatAnimals(result.impactTotals.animalsReleased)} animals
          </span>
          .
        </p>
      )}

      {r && result && (
        <section className="space-y-6 rounded-3xl border border-white/10 bg-void-900/40 p-6 sm:p-8">
          <h3 className="font-serif text-2xl text-void-50">Which Earth others chose</h3>
          <p className="text-sm text-void-400">
            You chose{" "}
            <span className="text-void-100">
              {EARTH_LABELS[r.initialEarth as keyof typeof EARTH_LABELS] ?? r.initialEarth}
            </span>{" "}
            first and{" "}
            <span className="text-void-100">
              {EARTH_LABELS[r.finalEarth as keyof typeof EARTH_LABELS] ?? r.finalEarth}
            </span>{" "}
            after living your assigned life.
          </p>
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-void-200">Before living a life</h4>
            <Bar label="Existing Earth" pct={result.aggregates.initialChoice.existingPct} tone="existing" />
            <Bar label="Vegan Earth" pct={result.aggregates.initialChoice.veganPct} tone="vegan" />
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-void-200">After living a life</h4>
            <Bar label="Existing Earth" pct={result.aggregates.finalChoice.existingPct} tone="existing" />
            <Bar label="Vegan Earth" pct={result.aggregates.finalChoice.veganPct} tone="vegan" />
          </div>
          <p className="text-xs text-void-500">
            Completed journeys: {result.aggregates.totals.journeysCompleted}.{" "}
            {result.aggregates.disclaimer}
          </p>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="secondary" onClick={onRestart}>
          Begin again
        </Button>
        <Link
          href="/method"
          className="inline-flex items-center justify-center rounded-full px-6 py-3 text-base text-void-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
        >
          How we calculate
        </Link>
        <Link
          href="/privacy"
          className="inline-flex items-center justify-center rounded-full px-6 py-3 text-base text-void-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
        >
          Privacy
        </Link>
      </div>
    </div>
  );
}
