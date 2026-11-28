"use client";

import { useCallback, useEffect, useState } from "react";
import type { AssignedLife, LifeStageDto } from "@/lib/client-api";
import { apiExperienceEvent, apiOpenStage, apiWatchSummary } from "@/lib/client-api";
import type { Consumption } from "@/lib/impact";
import { iconForSpecies } from "@/components/impact/animal-icons";
import { EscapeScene } from "./EscapeScene";
import { EncounterScene } from "./EncounterScene";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  journeyPublicId: string;
  assigned: AssignedLife;
  /** A/B: show the activist / consumer encounter. */
  showEncounter: boolean;
  consumption: Consumption | null;
  onEscapeAttempt: () => void;
  onEncounterViewed: () => void;
  onContinueToReflection: () => void;
};

export function LifeStages({
  journeyPublicId,
  assigned,
  showEncounter,
  consumption,
  onEscapeAttempt,
  onEncounterViewed,
  onContinueToReflection,
}: Props) {
  const stages = [...assigned.stages].sort((a, b) => a.sortOrder - b.sortOrder);
  const [activeId, setActiveId] = useState<string | null>(stages[0]?.id ?? null);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [textOnly, setTextOnly] = useState<Set<string>>(new Set());
  const [showTranscript, setShowTranscript] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [intenseAck, setIntenseAck] = useState<Set<string>>(new Set());

  const active: LifeStageDto | undefined = stages.find((s) => s.id === activeId);
  const activeIndex = stages.findIndex((s) => s.id === activeId);

  const openStage = useCallback(
    async (stage: LifeStageDto, scroll = true) => {
      setActiveId(stage.id);
      if (scroll && typeof window !== "undefined") {
        document.getElementById("life-stage")?.scrollIntoView({ block: "start", behavior: "smooth" });
      }
      setShowTranscript(false);
      setShowSources(false);
      if (!opened.has(stage.id)) {
        setOpened((prev) => new Set(prev).add(stage.id));
        try {
          await apiOpenStage(journeyPublicId, stage.id);
        } catch {
          /* non-blocking */
        }
      }
    },
    [journeyPublicId, opened]
  );

  useEffect(() => {
    if (stages[0]) {
      void openStage(stages[0], false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open first stage once
  }, []);

  const preferText = active && textOnly.has(active.id);
  const needsIntenseAck =
    active?.isIntense && !intenseAck.has(active.id) && !preferText;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-24">
      <header className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-dawn-400/70">
          A life you may receive
        </p>
        <h2 className="font-serif text-2xl text-void-50 sm:text-3xl">
          {assigned.title}
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-void-400">
          Move through the stages of this life. Some moments let you act — try.
          Prefer text-only descriptions where you need them.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row">
        <nav
          className="lg:w-64 lg:shrink-0"
          aria-label="Life stages"
        >
          <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {stages.map((stage, i) => {
              const isActive = stage.id === activeId;
              const wasOpened = opened.has(stage.id);
              return (
                <li key={stage.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => void openStage(stage)}
                    className={cn(
                      "w-full rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300",
                      isActive
                        ? "border-dawn-400/40 bg-white/10 text-void-50"
                        : "border-white/10 bg-white/5 text-void-300 hover:bg-white/8"
                    )}
                  >
                    <span className="text-xs text-void-500">{i + 1}</span>
                    <span className="ml-2">{stage.title}</span>
                    {wasOpened && !isActive && (
                      <span className="sr-only"> (visited)</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <article id="life-stage" className="min-w-0 flex-1 scroll-mt-20 space-y-5 rounded-3xl border border-white/10 bg-void-900/50 p-5 sm:p-8">
          {active ? (
            <>
              <h3 className="font-serif text-2xl text-void-50">{active.title}</h3>

              {needsIntenseAck ? (
                <div className="space-y-4 rounded-2xl border border-white/10 bg-void-950/60 p-6">
                  <p className="text-void-200">
                    This stage may include intense themes. You can continue with
                    a non-graphic written description instead of video.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setTextOnly((s) => new Set(s).add(active.id));
                        void apiWatchSummary({
                          journeyPublicId,
                          lifeStageId: active.id,
                          event: "text_only",
                        });
                      }}
                    >
                      Continue with text only
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() =>
                        setIntenseAck((s) => new Set(s).add(active.id))
                      }
                    >
                      Continue (may include video)
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="whitespace-pre-wrap leading-relaxed text-void-200">
                    {preferText && active.textOnlyVersion
                      ? active.textOnlyVersion
                      : active.description}
                  </p>

                  {!preferText && active.media[0] && (
                    <VideoPlayer
                      media={active.media[0]}
                      onWatchUpdate={({ deltaSeconds, percent, event }) => {
                        void apiWatchSummary({
                          journeyPublicId,
                          lifeStageId: active.id,
                          mediaAssetId: active.media[0]?.id,
                          deltaWatchedSeconds: deltaSeconds,
                          maxPercent: percent,
                          event,
                        });
                      }}
                    />
                  )}

                  {preferText && (
                    <p className="text-sm text-void-400">
                      Showing non-graphic text description.
                    </p>
                  )}

                  {active.escape && (
                    <EscapeScene
                      key={`escape-${active.id}`}
                      escape={active.escape}
                      icon={iconForSpecies(assigned.species.slug)}
                      onAttempt={(i) => {
                        onEscapeAttempt();
                        void apiExperienceEvent({
                          journeyPublicId,
                          type: "ESCAPE_ATTEMPTED",
                          lifeStageId: active.id,
                          payload: { action: i },
                        });
                      }}
                    />
                  )}

                  {showEncounter && active.encounter && (
                    <EncounterScene
                      key={`encounter-${active.id}`}
                      encounter={active.encounter}
                      products={assigned.products ?? []}
                      consumption={consumption}
                      onViewed={() => {
                        onEncounterViewed();
                        void apiExperienceEvent({
                          journeyPublicId,
                          type: "ENCOUNTER_VIEWED",
                          lifeStageId: active.id,
                        });
                      }}
                    />
                  )}

                  <div className="flex flex-wrap gap-2">
                    {active.textOnlyVersion && !preferText && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setTextOnly((s) => new Set(s).add(active.id));
                          void apiWatchSummary({
                            journeyPublicId,
                            lifeStageId: active.id,
                            event: "text_only",
                          });
                        }}
                      >
                        Prefer text description
                      </Button>
                    )}
                    {preferText && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setTextOnly((s) => {
                            const n = new Set(s);
                            n.delete(active.id);
                            return n;
                          });
                        }}
                      >
                        Show full stage content
                      </Button>
                    )}
                    {active.transcript && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowTranscript((v) => !v)}
                        aria-expanded={showTranscript}
                      >
                        {showTranscript ? "Hide transcript" : "Show transcript"}
                      </Button>
                    )}
                    {active.sources.length > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowSources((v) => !v)}
                        aria-expanded={showSources}
                      >
                        {showSources ? "Hide sources" : "Sources"}
                      </Button>
                    )}
                  </div>

                  {showTranscript && active.transcript && (
                    <div className="rounded-xl border border-white/10 bg-void-950/50 p-4 text-sm text-void-300">
                      <h4 className="mb-2 font-medium text-void-100">Transcript</h4>
                      <p className="whitespace-pre-wrap">{active.transcript}</p>
                    </div>
                  )}

                  {showSources && active.sources.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-void-950/50 p-4 text-sm">
                      <h4 className="mb-2 font-medium text-void-100">Sources</h4>
                      <ul className="space-y-3">
                        {active.sources.map((src) => (
                          <li key={src.id} className="text-void-300">
                            <span className="text-void-100">{src.title}</span>
                            {src.publisher && (
                              <span className="text-void-400"> — {src.publisher}</span>
                            )}
                            {src.url && (
                              <>
                                {" "}
                                <a
                                  href={src.url}
                                  className="text-dawn-300 underline-offset-2 hover:underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Link
                                </a>
                              </>
                            )}
                            {src.notes && (
                              <p className="mt-1 text-xs text-void-500">{src.notes}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <p className="text-void-400">No stages available for this life.</p>
          )}
        </article>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {activeIndex >= 0 && activeIndex < stages.length - 1 && (
          <Button
            type="button"
            size="lg"
            onClick={() => void openStage(stages[activeIndex + 1]!)}
          >
            Next: {stages[activeIndex + 1]!.title}
          </Button>
        )}
        <Button
          type="button"
          size="lg"
          variant={activeIndex === stages.length - 1 ? "primary" : "ghost"}
          onClick={onContinueToReflection}
        >
          Continue to reflection
        </Button>
      </div>
    </div>
  );
}
