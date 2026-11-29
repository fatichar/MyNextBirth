"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Starfield } from "@/components/atmosphere/Starfield";
import { motion } from "framer-motion";
import { EarthChoiceCard } from "./EarthChoiceCard";
import { SpeciesReveal } from "./SpeciesReveal";
import { LifeGame } from "@/components/game/LifeGame";
import { FilmPlayer } from "@/components/film/FilmPlayer";
import { filmForLife } from "@/content/film";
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
import type { LifestyleAnswers } from "@/lib/lifestyle";

type Phase =
  | "intro"
  | "choice"
  | "lifestyle"
  | "reveal"
  | "life"
  | "impact"
  | "results";

/** Incomplete journey that can be resumed after a refresh — never auto-applied on launch. */
type ResumableJourney = {
  publicId: string;
  initialEarth: EarthType | null;
  assigned: AssignedLife | null;
  hasLifestyle: boolean;
  lifestyle: LifestyleAnswers | null;
  contentVariant: string | null;
  startedAt: number;
};

export function JourneyExperience() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [publicId, setPublicId] = useState<string | null>(null);
  const [assigned, setAssigned] = useState<AssignedLife | null>(null);
  const [, setInitialEarth] = useState<EarthType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumable, setResumable] = useState<ResumableJourney | null>(null);
  const [lifestyle, setLifestyle] = useState<LifestyleAnswers | null>(null);
  const [contentVariant, setContentVariant] = useState<string | null>(null);
  const [, setEscapeAttempts] = useState(0);
  const [, setEncounterSeen] = useState(false);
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
        if (data.hasCommitment) {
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

  // Each phase starts at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  const begin = useCallback(async () => {
    setLoading(true);
    setError(null);
    // Starting over abandons any previous incomplete journey in this browser.
    clearJourneyId();
    setResumable(null);
    setAssigned(null);
    setInitialEarth(null);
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
      setPhase("life");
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

      <header className={`absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-6 ${phase === "life" ? "hidden" : ""}`}>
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

      <main id="main" className="relative z-10 flex min-h-[100dvh] flex-col justify-center py-20">
        {phase === "intro" && (
          <div className="mx-auto max-w-2xl space-y-10 px-4 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4 }}
              className="font-serif text-4xl leading-tight text-void-50 sm:text-6xl md:text-7xl"
            >
              Your next life
              <br />
              is about to begin.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1.2 }}
              className="text-lg text-void-300 sm:text-xl"
            >
              You get to choose the world you&apos;re born into.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8, duration: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void begin()}
                disabled={loading || checkingResume}
                className="rounded-full bg-dawn-500 px-10 py-4 text-lg font-medium text-void-950 shadow-[0_0_60px_-10px_rgba(223,155,76,0.7)] hover:bg-dawn-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300 disabled:opacity-60"
              >
                {loading ? "…" : resumable ? "Start again" : "I’m ready"}
              </motion.button>
              {resumable && (
                <button
                  type="button"
                  onClick={continueJourney}
                  disabled={loading}
                  className="text-sm text-void-400 underline-offset-4 hover:text-void-100 hover:underline"
                >
                  Continue where I left off
                </button>
              )}
              <p className="pt-4 text-xs text-void-500">About 6 minutes · anonymous · no sign-up</p>
            </motion.div>
            {error && (
              <p className="text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
          </div>
        )}

        {phase === "choice" && (
          <div className="mx-auto w-full max-w-5xl space-y-8 px-4">
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="text-center font-serif text-3xl text-void-50 sm:text-5xl"
            >
              Where will you be born?
            </motion.h2>
            <div className="grid gap-5 md:grid-cols-2">
              {(["EXISTING", "VEGAN"] as const).map((earth, i) => (
                <motion.div
                  key={earth}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.2, duration: 0.8 }}
                >
                  <EarthChoiceCard
                    earth={earth}
                    title={EARTH_LABELS[earth]}
                    description={EARTH_DESCRIPTIONS[earth]}
                    disabled={loading}
                    onSelect={() => void selectEarth(earth)}
                  />
                </motion.div>
              ))}
            </div>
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
          <SpeciesReveal assigned={assigned} onContinue={() => setPhase("life")} />
        )}

        {phase === "life" && assigned && publicId && filmForLife(assigned.slug) && (
          <FilmPlayer
            film={filmForLife(assigned.slug)!}
            journeyPublicId={publicId}
            assigned={assigned}
            showEncounter={getVariant(contentVariant).encounter}
            onEscapeAttempt={() => setEscapeAttempts((n) => n + 1)}
            onEncounterViewed={() => setEncounterSeen(true)}
            onDone={() => setPhase("impact")}
          />
        )}

        {phase === "life" && assigned && publicId && !filmForLife(assigned.slug) && (
          <LifeGame
            journeyPublicId={publicId}
            assigned={assigned}
            showEncounter={getVariant(contentVariant).encounter}
            consumption={lifestyle?.consumption ?? null}
            onEscapeAttempt={() => setEscapeAttempts((n) => n + 1)}
            onEncounterViewed={() => setEncounterSeen(true)}
            onDone={() => setPhase("impact")}
          />
        )}

        {phase === "impact" && publicId && (
          <ImpactAdjust
            journeyPublicId={publicId}
            initial={lifestyle?.consumption ?? {}}
            ageBracket={lifestyle?.ageBracket}
            journeyStartedAt={journeyStartedAt.current}
            onCommitted={(res, committed) => {
              setCommit({ result: res, committed });
              clearJourneyId();
              setPhase("results");
            }}
          />
        )}

        {phase === "results" && (
          <ResultsView
            commit={commit?.result ?? null}
            initial={lifestyle?.consumption ?? null}
            committed={commit?.committed ?? null}
            contentVariant={contentVariant}
            onRestart={restart}
          />
        )}
      </main>


    </div>
  );
}
