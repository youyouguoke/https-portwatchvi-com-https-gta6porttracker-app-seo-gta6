// Shared date formatting for the board: the site writes its dates as the
// tracker itself reads them — "26 Nov 2026" in English, localized on locale
// pages ("26 nov 2026", "26 нояб. 2026 г.", "2026年11月26日") — coordinated
// UTC on the server, the viewer's zone only where the page says "local".

const formatters = new Map<string, Intl.DateTimeFormat>();

function dayFormatter(language: string): Intl.DateTimeFormat {
  const key = (language || "en").trim().toLowerCase();
  let formatter = formatters.get(key);
  if (!formatter) {
    // en keeps the tracker's own spelling ("26 Nov 2026"); other languages
    // get their natural long date. All pinned to UTC so build and serve agree.
    const locale = key === "en" ? "en-GB" : key;
    formatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    formatters.set(key, formatter);
  }
  return formatter;
}

/** "2026-11-26" (or a full ISO instant) → "26 Nov 2026" / "2026年11月26日". */
export function formatDay(value: string | undefined, language?: string): string {
  if (!value) return "";
  const date = new Date(value.length <= 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return dayFormatter(language ?? "en").format(date);
}

/** Whole days between two dates (a → b, floored). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(fromIso).getTime();
  const to = new Date(toIso).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.floor((to - from) / 86400000);
}
