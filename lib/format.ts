// Shared date formatting for the board: the site writes its dates as the
// tracker itself reads them — "26 Nov 2026", coordinated UTC on the server,
// the viewer's zone only where the page says "local".

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();
function dayFormat(locale: string): Intl.DateTimeFormat {
  let fmt = DAY_FORMATS.get(locale);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    DAY_FORMATS.set(locale, fmt);
  }
  return fmt;
}

/** A page path ("/zh/projects/") → the BCP-47 tag its language formats dates in. */
export function localeTag(path: string): string {
  if (/^\/zh(?:\/|$)/.test(path)) return "zh-CN";
  if (/^\/de(?:\/|$)/.test(path)) return "de-DE";
  if (/^\/ja(?:\/|$)/.test(path)) return "ja-JP";
  return "en-GB";
}

/** "2026-11-26" (or a full ISO instant) → "26 Nov 2026" (localized: pass localeTag(path)). */
export function formatDay(value: string | undefined, locale = "en-GB"): string {
  if (!value) return "";
  const date = new Date(value.length <= 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return locale === "en-GB" ? DAY.format(date) : dayFormat(locale).format(date);
}

/** Whole days between two dates (a → b, floored). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(fromIso).getTime();
  const to = new Date(toIso).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.floor((to - from) / 86400000);
}
