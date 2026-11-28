"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaDto } from "@/lib/client-api";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Props = {
  media: MediaDto;
  onWatchUpdate?: (payload: {
    deltaSeconds: number;
    percent: number;
    event?: "started" | "paused" | "completed" | "skipped" | "replayed";
  }) => void;
  className?: string;
};

/**
 * Media abstraction: self-hosted video, privacy embeds, or placeholder.
 * Never autoplays with sound. No autoplay of intense content.
 */
export function VideoPlayer({ media, onWatchUpdate, className }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastTimeRef = useRef(0);
  const accumulatedRef = useRef(0);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  const flush = useCallback(
    (event?: "started" | "paused" | "completed" | "skipped" | "replayed") => {
      const delta = accumulatedRef.current;
      accumulatedRef.current = 0;
      const el = videoRef.current;
      const percent =
        el && el.duration && Number.isFinite(el.duration)
          ? Math.min(100, (el.currentTime / el.duration) * 100)
          : 0;
      if (delta > 0.25 || event) {
        onWatchUpdate?.({
          deltaSeconds: delta,
          percent,
          event,
        });
      }
    },
    [onWatchUpdate]
  );

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        videoRef.current?.pause();
        flush("paused");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      flush("paused");
    };
  }, [flush]);

  if (media.provider === "PLACEHOLDER" || !media.url || media.url.startsWith("placeholder:")) {
    return (
      <div
        className={cn(
          "flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-void-900/80 p-6 text-center",
          className
        )}
        role="img"
        aria-label={media.altText ?? "Video placeholder"}
      >
        <div className="h-12 w-12 rounded-full border border-dawn-400/30 bg-dawn-500/10" />
        <p className="max-w-sm text-sm text-void-200">
          {media.caption ??
            "Video media will appear here. Replace placeholder URLs in content without changing application code."}
        </p>
        {media.attribution && (
          <p className="text-xs text-void-400">{media.attribution}</p>
        )}
      </div>
    );
  }

  if (media.provider === "YOUTUBE_PRIVACY" || media.provider === "VIMEO") {
    const src =
      media.embedUrl ||
      (media.provider === "YOUTUBE_PRIVACY"
        ? media.url.replace("watch?v=", "embed/").replace("youtube.com", "youtube-nocookie.com")
        : media.url);
    return (
      <div className={cn("aspect-video overflow-hidden rounded-2xl border border-white/10", className)}>
        <iframe
          src={src}
          title={media.altText ?? "Embedded video"}
          className="h-full w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        {media.caption && (
          <p className="mt-2 text-xs text-void-400">{media.caption}</p>
        )}
      </div>
    );
  }

  // SELF_HOSTED
  if (failed) {
    return (
      <div
        className={cn(
          "flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-void-900/80 p-6 text-center",
          className
        )}
      >
        <p className="text-sm text-void-200">This video could not be loaded.</p>
        <p className="text-xs text-void-400">
          You can continue with the written description for this life stage.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <video
        ref={videoRef}
        className="aspect-video w-full rounded-2xl border border-white/10 bg-black"
        controls
        playsInline
        preload="metadata"
        poster={media.posterUrl ?? undefined}
        aria-label={media.altText ?? "Life stage video"}
        onPlay={() => {
          setPlaying(true);
          if (videoRef.current && videoRef.current.currentTime < 0.5) {
            flush("started");
          } else if (lastTimeRef.current > 1 && videoRef.current) {
            // possible replay
            if (videoRef.current.currentTime < lastTimeRef.current - 2) {
              flush("replayed");
            }
          }
        }}
        onPause={() => {
          setPlaying(false);
          flush("paused");
        }}
        onTimeUpdate={() => {
          const el = videoRef.current;
          if (!el) return;
          const t = el.currentTime;
          const delta = Math.max(0, t - lastTimeRef.current);
          // ignore large seeks
          if (delta < 2) {
            accumulatedRef.current += delta;
          }
          lastTimeRef.current = t;
          if (accumulatedRef.current >= 5) {
            flush();
          }
        }}
        onEnded={() => {
          setPlaying(false);
          flush("completed");
        }}
        onError={() => setFailed(true)}
      >
        <source src={media.url} />
        Your browser does not support embedded video.
      </video>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            const el = videoRef.current;
            if (!el) return;
            el.pause();
            el.currentTime = el.duration || el.currentTime;
            flush("skipped");
          }}
        >
          Skip video
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            const el = videoRef.current;
            if (!el) return;
            el.currentTime = 0;
            void el.play();
            flush("replayed");
          }}
        >
          Replay
        </Button>
        {playing && (
          <span className="self-center text-xs text-void-400" aria-live="polite">
            Playing
          </span>
        )}
      </div>
      {media.caption && <p className="text-xs text-void-400">{media.caption}</p>}
      {media.attribution && (
        <p className="text-xs text-void-500">{media.attribution}</p>
      )}
    </div>
  );
}
