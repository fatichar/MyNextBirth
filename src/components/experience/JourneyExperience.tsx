"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Starfield } from "@/components/atmosphere/Starfield";
import { Button } from "@/components/ui/Button";
import { EarthChoiceCard } from "./EarthChoiceCard";
import { SpeciesReveal } from "./SpeciesReveal";
import { LifeStages } from "./LifeStages";
import { Reflection } from "./Reflection";
import { ResultsView } from "./ResultsView";
import {
  apiAssignLife,
  apiChooseEarth,
  apiStartJourney,
  clearJourneyId,
  loadJourneyId,
  parseRefFromSearch,
  parseUtmFromSearch,
  persistJourneyId,
  type AssignedLife,
  type CommitResult,
  type LifestyleAnswersDto,
} from "@/lib/client-api";
import { ImpactAdjust } from "@/components/impact/ImpactAdjust";
import { getVariant } from "@/content/experiments";
import type { Consumption } from "@/lib/impact";
import { LifestyleQuiz } from "./LifestyleQuiz";
import { EARTH_DESCRIPTIONS, EARTH_LABELS } from "@/lib/content-types";
import { deviceClassFromWidth } from "@/lib/utils";
import type { EarthType } from "@prisma/client";
import type { apiFinalChoice } from "@/lib/client-api";
import type { LifestyleAnswers } from "@/lib/lifestyle";

type Phase =
  | "intro"
  | "choice"
  | "lifestyle"
  | "reveal"
  | "life"
  | "reflection"
  | "impact"
  | "results";

type FinalResult = Awaited<ReturnType<typeof apiFinalChoice>>;

/** Incomplete journey that can be resumed after a refresh — never auto-applied on launch. */
type ResumableJourney = {
  publicId: string;
  initialEarth: EarthType | null;
  assigned: AssignedLife | null;
  hasLifestyle: boolean;
  lifestyle: LifestyleAnswers | null;
  contentVariant: string | null;
  /** Final Earth chosen but impact screen not completed yet. */
  needsImpact: boolean;
  startedAt: number;
};

export function JourneyExperience() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [publicId, setPublicId] = useState<string | null>(null);
  const [assigned, setAssigned] = useState<AssignedLife | null>(null);
  const [initialEarth, setInitialEarth] = useState<EarthType | null>(null);
  const [result, setResult] = useState<FinalResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [soundConsent, setSoundConsent] = useState(false);
  const [resumable, setResumable] = useState<ResumableJourney | null>(null);
  const [lifestyle, setLifestyle] = useState<LifestyleAnswers | null>(null);
  const [contentVariant, setContentVariant] = useState<string | null>(null);
  const [escapeAttempts, setEscapeAttempts] = useState(0);
  const [encounterSeen, setEncounterSeen] = useState(false);
  const [commit, setCommit] = useState<{ result: CommitResult; committed: Consumption } | null>(null);
  const [checkingResume, setCheckingResume] = useState(true);
  const choiceStarted = useRef<number | null>(null);
  const journeyStartedAt = useRef<number>(Date.now());

  // Detect an incomplete journey for optional resume — always land on intro first.
  // Do not auto-jump past the opening scene (that felt like a broken launch).
  useEffect(() => {
    let cancelled = false;
    const id = loadJourneyId();
    if (!id) {
      setCheckingResume(false);
      return;
    }
    void (async () => {
      try {
        const res = await fetch(`/api/journey/${id}`);
        if (cancelled) return;
        if (!res.ok) {
          clearJourneyId();
          return;
        }
        const data = await res.json();
        if (cancelled) return;
        if (data.status === "COMPLETED" && data.finalEarth && data.hasCommitment) {
          // Finished journeys should not block a fresh start.
          clearJourneyId();
          return;
        }
        setResumable({
          publicId: data.publicId as string,
          initialEarth: (data.initialEarth as EarthType | null) ?? null,
          assigned: (data.assigned as AssignedLife | null) ?? null,
          hasLifestyle: Boolean(data.lifestyleAnswers),
          lifestyle: (data.lifestyleAnswers as LifestyleAnswers | null) ?? null,
          contentVariant: (data.contentVariant as string | null) ?? null,
          needsImpact: Boolean(data.finalEarth) && !data.hasCommitment,
          startedAt: data.startedAt
            ? new Date(data.startedAt).getTime()
            : Date.now(),
        });
      } catch {
        /* ignore restore errors */
      } finally {
        if (!cancelled) setCheckingResume(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const begin = useCallback(async () => {
    setLoading(true);
    setError(null);
    // Starting over abandons any previous incomplete journey in this browser.
    clearJourneyId();
    setResumable(null);
    setAssigned(null);
    setInitialEarth(null);
    setResult(null);
    setLifestyle(null);
    setCommit(null);
    setEscapeAttempts(0);
    setEncounterSeen(false);
    try {
      const utm =
        typeof window !== "undefined"
          ? parseUtmFromSearch(window.location.search)
          : {};
      const dnt =
        typeof navigator !== "undefined" &&
        // @ts-expect-error doNotTrack varies by browser
        (navigator.doNotTrack === "1" || window.doNotTrack === "1");

      const data = await apiStartJourney({
        referrer: typeof document !== "undefined" ? document.referrer || null : null,
        ...utm,
        dnt: Boolean(dnt),
        deviceClass:
          typeof window !== "undefined"
            ? deviceClassFromWidth(window.innerWidth)
            : null,
        ref:
          typeof window !== "undefined"
            ? parseRefFromSearch(window.location.search)
            : null,
      });
      setPublicId(data.publicId);
      setContentVariant(data.contentVariant);
      persistJourneyId(data.publicId);
      journeyStartedAt.current = Date.now();
      choiceStarted.current = Date.now();
      setPhase("choice");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the journey");
    } finally {
      setLoading(false);
    }
  }, []);

  const continueJourney = useCallback(() => {
    if (!resumable) return;
    setPublicId(resumable.publicId);
    setLifestyle(resumable.lifestyle);
    setContentVariant(resumable.contentVariant);
    journeyStartedAt.current = resumable.startedAt;
    choiceStarted.current = Date.now();
    setError(null);

    if (resumable.assigned && resumable.initialEarth) {
      // Skip the assignment reveal on resume — they already committed a species.
      setAssigned(resumable.assigned);
      setInitialEarth(resumable.initialEarth);
      setPhase(resumable.needsImpact ? "impact" : "life");
    } else if (resumable.initialEarth) {
      setInitialEarth(resumable.initialEarth);
      if (resumable.hasLifestyle) {
        void (async () => {
          setLoading(true);
          try {
            const data = await apiAssignLife({
              journeyPublicId: resumable.publicId,
            });
            setAssigned(data.assigned);
            setPhase("reveal");
          } catch {
            setPhase("lifestyle");
          } finally {
            setLoading(false);
          }
        })();
      } else {
        setPhase("lifestyle");
      }
    } else {
      setPhase("choice");
    }
    setResumable(null);
  }, [resumable]);

  const selectEarth = useCallback(
    async (earth: EarthType) => {
      if (!publicId) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiChooseEarth({
          journeyPublicId: publicId,
          earth,
          timeToChooseMs: choiceStarted.current
            ? Date.now() - choiceStarted.current
            : undefined,
        });
        setInitialEarth(data.initialEarth as EarthType);

        if (data.needsLifestyle) {
          // Asked on both Earths so impact can be measured; only Existing Earth filters by it.
          setPhase("lifestyle");
          return;
        }

        const assignedData = await apiAssignLife({
          journeyPublicId: publicId,
        });
        setAssigned(assignedData.assigned);
        setPhase("reveal");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save your choice");
      } finally {
        setLoading(false);
      }
    },
    [publicId]
  );

  const submitLifestyle = useCallback(
    async (answers: LifestyleAnswers) => {
      if (!publicId) return;
      setLoading(true);
      setError(null);
      try {
        const dto: LifestyleAnswersDto = answers;
        const data = await apiAssignLife({
          journeyPublicId: publicId,
          lifestyle: dto,
        });
        setLifestyle(answers);
        setAssigned(data.assigned);
        setInitialEarth((data.initialEarth as EarthType) ?? "EXISTING");
        setPhase("reveal");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not assign a life");
      } finally {
        setLoading(false);
      }
    },
    [publicId]
  );

  function restart() {
    clearJourneyId();
    setPublicId(null);
    setAssigned(null);
    setInitialEarth(null);
    setResult(null);
    setResumable(null);
    setLifestyle(null);
    setCommit(null);
    setEscapeAttempts(0);
    setEncounterSeen(false);
    setPhase("intro");
    setError(null);
  }

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-void-950 text-void-50">
      <Starfield />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(100,80,160,0.12)_0%,transparent_55%)]"
        aria-hidden
      />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-void-900 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-6">
        <span className="text-xs font-medium tracking-[0.2em] text-void-400">
          MYNEXTBIRTH
        </span>
        <nav className="flex gap-3 text-xs text-void-400" aria-label="Secondary">
          <Link href="/about" className="hover:text-void-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 rounded">
            About
          </Link>
          <Link href="/privacy" className="hover:text-void-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 rounded">
            Privacy
          </Link>
        </nav>
      </header>

      <main
        id="main"
        className="relative z-10 flex min-h-[100dvh] flex-col justify-center py-20"
      >
        {phase === "intro" && (
          <div className="mx-auto max-w-2xl space-y-8 px-4 text-center animate-fade-up">
            <p className="text-sm uppercase tracking-[0.3em] text-dawn-400/80">
              Before birth
            </p>
            <h1 className="font-serif text-4xl leading-tight text-void-50 sm:text-5xl md:text-6xl">
              Your next life is about to begin.
            </h1>
            <p className="text-lg text-void-300 sm:text-xl">
              You may choose the kind of Earth on which you will be born.
            </p>
            <p className="text-sm text-void-500">
              An interactive ethical thought experiment. Anonymous. No account
              required.
            </p>
            <div className="flex flex-col items-center gap-4 pt-4">
              <Button
                type="button"
                size="lg"
                onClick={() => void begin()}
                disabled={loading || checkingResume}
              >
                {loading
                  ? "Preparing…"
                  : resumable
                    ? "Start from the beginning"
                    : "I am ready"}
              </Button>
              {resumable && (
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={continueJourney}
                  disabled={loading}
                >
                  {resumable.assigned
                    ? "Continue your unfinished journey"
                    : resumable.initialEarth === "EXISTING"
                      ? "Continue where you left off"
                      : resumable.initialEarth
                        ? "Continue where you left off"
                        : "Continue choosing an Earth"}
                </Button>
              )}
              <label className="flex max-w-sm cursor-pointer items-start gap-2 text-left text-xs text-void-500">
                <input
                  type="checkbox"
                  className="mt-0.5 rounded border-void-600 bg-void-900"
                  checked={soundConsent}
                  onChange={(e) => setSoundConsent(e.target.checked)}
                />
                <span>
                  Enable ambient sound later if available (off by default; never
                  required)
                </span>
              </label>
            </div>
            {error && (
              <p className="text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {phase === "choice" && (
          <div className="mx-auto max-w-5xl space-y-10 px-4 animate-fade-up">
            <header className="space-y-3 text-center">
              <p className="text-sm uppercase tracking-[0.25em] text-dawn-400/70">
                Choose an Earth
              </p>
              <h2 className="font-serif text-3xl text-void-50 sm:text-4xl">
                Where will you be born?
              </h2>
              <p className="mx-auto max-w-xl text-void-400">
                Both options are real possibilities in this thought experiment.
                Choose the world you would accept for your next life.
              </p>
            </header>
            <div className="grid gap-6 md:grid-cols-2">
              <EarthChoiceCard
                earth="EXISTING"
                title={EARTH_LABELS.EXISTING}
                description={EARTH_DESCRIPTIONS.EXISTING}
                disabled={loading}
                onSelect={() => void selectEarth("EXISTING")}
              />
              <EarthChoiceCard
                earth="VEGAN"
                title={EARTH_LABELS.VEGAN}
                description={EARTH_DESCRIPTIONS.VEGAN}
                disabled={loading}
                onSelect={() => void selectEarth("VEGAN")}
              />
            </div>
            {loading && (
              <p className="text-center text-sm text-void-400" aria-live="polite">
                Recording your choice…
              </p>
            )}
            {error && (
              <p className="text-center text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {phase === "lifestyle" && (
          <LifestyleQuiz
            loading={loading}
            error={error}
            onSubmit={(answers) => void submitLifestyle(answers)}
          />
        )}

        {phase === "reveal" && assigned && (
          <SpeciesReveal
            assigned={assigned}
            onContinue={() => setPhase("life")}
          />
        )}

        {phase === "life" && assigned && publicId && (
          <LifeStages
            journeyPublicId={publicId}
            assigned={assigned}
            showEncounter={getVariant(contentVariant).encounter}
            consumption={lifestyle?.consumption ?? null}
            onEscapeAttempt={() => setEscapeAttempts((n) => n + 1)}
            onEncounterViewed={() => setEncounterSeen(true)}
            onContinueToReflection={() => setPhase("reflection")}
          />
        )}

        {phase === "reflection" && assigned && publicId && initialEarth && (
          <Reflection
            journeyPublicId={publicId}
            assigned={assigned}
            initialEarth={initialEarth}
            journeyStartedAt={journeyStartedAt.current}
            consumption={lifestyle?.consumption ?? null}
            ageBracket={lifestyle?.ageBracket}
            escapeAttempts={escapeAttempts}
            encounterSeen={encounterSeen}
            onComplete={(res) => {
              setResult(res);
              setPhase("impact");
            }}
          />
        )}

        {phase === "impact" && publicId && (
          <ImpactAdjust
            journeyPublicId={publicId}
            initial={lifestyle?.consumption ?? {}}
            ageBracket={lifestyle?.ageBracket}
            onCommitted={(res, committed) => {
              setCommit({ result: res, committed });
              clearJourneyId();
              setPhase("results");
            }}
          />
        )}

        {phase === "results" && (
          <ResultsView
            result={result}
            commit={commit?.result ?? null}
            initial={lifestyle?.consumption ?? null}
            committed={commit?.committed ?? null}
            contentVariant={contentVariant}
            onRestart={restart}
          />
        )}
      </main>

      {/* soundConsent reserved for future ambient audio */}
      <span className="sr-only" aria-hidden>
        {soundConsent ? "Sound consent granted" : "Sound consent not granted"}
      </span>
    </div>
  );
}
