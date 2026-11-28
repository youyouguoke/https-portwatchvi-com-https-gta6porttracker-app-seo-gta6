"use client";

import { useEffect } from "react";
import { reportEvent } from "@/lib/telemetry";

/** Fires the plan's answer_view event once the one-line answer is actually
 * on screen — the answer block is what the tracker sells, so the plan
 * measures it entering the viewport, not the page load. */
export function AnswerViewTracker({ lastCheckedAt }: { lastCheckedAt?: string }) {
  useEffect(() => {
    const target = document.getElementById("answer");
    if (!target || typeof IntersectionObserver === "undefined") return;

    let fired = false;
    const ageDays = lastCheckedAt
      ? Math.max(0, Math.floor((Date.now() - new Date(`${lastCheckedAt}T13:05:00Z`).getTime()) / 86400000))
      : 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!fired && entries.some((entry) => entry.isIntersecting)) {
          fired = true;
          reportEvent("answer_view", {
            route: "/",
            answer_status: "unplayable",
            evidence_level: "verified",
            data_age_days: ageDays,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [lastCheckedAt]);

  return null;
}
