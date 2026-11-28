"use client";

import { useEffect } from "react";
import { apiShareVisit } from "@/lib/client-api";

/** Counts a landing visit from a real browser (link-preview crawlers don't run JS). */
export function ShareVisitBeacon({ token }: { token: string }) {
  useEffect(() => {
    const key = `mnb_visit_${token}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable: still count */
    }
    void apiShareVisit(token);
  }, [token]);
  return null;
}
