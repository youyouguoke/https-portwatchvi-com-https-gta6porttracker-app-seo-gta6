"use client";

import { useEffect, useState } from "react";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

// The board's freshness stamp (the signature move in the header): the date
// the board was last checked, in coordinated UTC by default, switchable to
// the visitor's local time (P11). Past the verification period the dot turns
// amber and the strip says the board may be stale (P1).

const CHECK_TIME_UTC = "13:05";
const STALE_AFTER_DAYS = 7;

function boardInstant(lastCheckedAt: string): Date {
  return new Date(`${lastCheckedAt}T${CHECK_TIME_UTC}:00Z`);
}

function formatDate(date: Date, locale: string, timeZone: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(date);
}

function formatTime(date: Date, locale: string, timeZone: string | undefined): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}

export function FreshnessStrip({ lastCheckedAt, t, locale = "en-GB" }: { lastCheckedAt: string; t: UiStrings; locale?: string }) {
  const [local, setLocal] = useState(false);
  const [stale, setStale] = useState(false);

  useEffect(() => {
    const checked = boardInstant(lastCheckedAt).getTime();
    const ageDays = Math.floor((Date.now() - checked) / 86400000);
    setStale(ageDays > STALE_AFTER_DAYS);
  }, [lastCheckedAt]);

  const instant = boardInstant(lastCheckedAt);
  const time = local ? `${formatTime(instant, locale, undefined)} local` : `${CHECK_TIME_UTC} UTC`;
  const label = formatMessage(t.freshnessLabel, {
    date: formatDate(instant, locale, local ? undefined : "UTC"),
    time,
  });

  return (
    <span className={"freshness" + (stale ? " stale" : "")}>
      <span className="dot" aria-hidden="true" />
      <span className="fresh-time">
        {label}
        {stale ? ` — ${t.staleSuffix}` : ""}
      </span>
      <button
        type="button"
        className="fresh-toggle"
        aria-pressed={local}
        onClick={() => setLocal((value) => !value)}
      >
        {local ? t.showUtcTime : t.showLocalTime}
      </button>
    </span>
  );
}
