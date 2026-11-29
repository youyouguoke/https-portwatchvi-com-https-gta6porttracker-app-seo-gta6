// The site's own in-page event line. The owner decided on 2026-11-29 not to
// connect Shipsite's statistics: nothing is posted to the Worker, nothing is
// stored in D1, and no third-party analytics loads, so the site records no
// numbers about its visitors at all. reportEvent only appends to
// window.__shipsiteEvents — the page's own local line, readable in the
// browser — so the wiring that already calls it keeps working unchanged.
// The /api/_site/events route stays in worker.mjs (it answers, unused).

type EventProps = Record<string, string | number | boolean>;

const SESSION_ENTRANCE_KEY = "gta6pr-entrance";

export function reportEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const at = new Date().toISOString();
  const path = window.location.pathname;
  const win = window as unknown as { __shipsiteEvents?: unknown[] };
  if (!Array.isArray(win.__shipsiteEvents)) win.__shipsiteEvents = [];
  const trimmed: EventProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    const serialized = String(value);
    trimmed[key] = serialized.length > 80 ? serialized.slice(0, 80) : value;
  }
  win.__shipsiteEvents.push({ name, path, at, props: trimmed });
}

// One page_view per document load. entrance marks the session's first view or
// an arrival from another site, per the plan's measurement section.
export function pageView(): void {
  if (typeof window === "undefined") return;
  let entrance = false;
  try {
    const referrer = document.referrer;
    let external = false;
    if (referrer) {
      try {
        external = new URL(referrer).host !== window.location.host;
      } catch {
        external = false;
      }
    }
    if (!window.sessionStorage.getItem(SESSION_ENTRANCE_KEY) || external) {
      entrance = true;
      window.sessionStorage.setItem(SESSION_ENTRANCE_KEY, "1");
    }
  } catch {
    entrance = false;
  }
  reportEvent("page_view", entrance ? { entrance: true } : {});
}
