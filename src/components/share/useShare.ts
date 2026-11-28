"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiShareEvent, type ShareMethod } from "@/lib/client-api";

export type ShareInput = {
  title: string;
  text: string;
  url: string;
  /** Optional PNG card, attached when the OS share sheet accepts files. */
  imageUrl?: string;
  /** Commitment share token, for share analytics. */
  token?: string;
};

/**
 * OS share sheet (navigator.share) with an image when supported, falling back
 * to copy-link and a WhatsApp link. The image is fetched ahead of time because
 * Safari drops the user gesture if share() waits on a network request.
 */
export function useShare(input: ShareInput) {
  const [canNative, setCanNative] = useState(false);
  const [copied, setCopied] = useState(false);
  const file = useRef<File | null>(null);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    file.current = null;
    if (!input.imageUrl || typeof navigator === "undefined" || !navigator.canShare) return;
    let cancelled = false;
    fetch(input.imageUrl)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (cancelled || !blob) return;
        const f = new File([blob], "mynextbirth.png", { type: "image/png" });
        if (navigator.canShare?.({ files: [f] })) file.current = f;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [input.imageUrl]);

  const track = useCallback(
    (method: ShareMethod) => {
      if (input.token) void apiShareEvent(input.token, method);
    },
    [input.token]
  );

  const shareNative = useCallback(async () => {
    const base = { title: input.title, text: input.text, url: input.url };
    try {
      if (file.current) {
        await navigator.share({ ...base, files: [file.current] });
        track("native_file");
      } else {
        await navigator.share(base);
        track("native");
      }
      return true;
    } catch (e) {
      // AbortError = user closed the sheet; not a failure worth surfacing.
      return e instanceof DOMException && e.name === "AbortError";
    }
  }, [input.title, input.text, input.url, track]);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(`${input.text} ${input.url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track("copy");
    } catch {
      setCopied(false);
    }
  }, [input.text, input.url, track]);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${input.text} ${input.url}`)}`;

  return { canNative, shareNative, copyLink, copied, whatsappHref, trackWhatsapp: () => track("whatsapp") };
}
