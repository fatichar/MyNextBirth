"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";

/**
 * Loads optional Umami only after consent when a script URL is configured.
 * First-party journey analytics do not require this component.
 */
export function ConsentAnalytics() {
  const scriptUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const [consent, setConsent] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("mnb_analytics_consent");
      if (stored === "1") setConsent(true);
      else if (stored === "0") setConsent(false);
      else setConsent(null);
    } catch {
      setConsent(null);
    }
  }, []);

  if (!scriptUrl || !websiteId) return null;

  function accept() {
    try {
      localStorage.setItem("mnb_analytics_consent", "1");
    } catch {
      /* ignore */
    }
    setConsent(true);
  }

  function decline() {
    try {
      localStorage.setItem("mnb_analytics_consent", "0");
    } catch {
      /* ignore */
    }
    setConsent(false);
  }

  return (
    <>
      {consent === null && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-void-950/95 p-4 text-sm text-void-200 backdrop-blur"
          role="dialog"
          aria-label="Analytics consent"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Optional page analytics (Umami) help us understand whether this
              experience is used. First-party journey stats are anonymous and
              described on the{" "}
              <Link href="/privacy" className="text-dawn-300 underline-offset-2 hover:underline">
                privacy page
              </Link>
              .
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={decline}
                className="rounded-full border border-white/15 px-4 py-2 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={accept}
                className="rounded-full bg-dawn-500/90 px-4 py-2 text-void-950 hover:bg-dawn-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dawn-300"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
      {consent === true && (
        <Script
          async
          defer
          src={scriptUrl}
          data-website-id={websiteId}
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
