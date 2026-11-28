// The site's own event recording. Every event is appended to
// window.__shipsiteEvents (the page's own data line, readable in the browser)
// and posted to the site's Worker, which keeps it in D1. QA reads the window
// array; the Worker row is the durable copy. Nothing here goes to a third
// party: the site records its own numbers.

type EventProps = Record<string, string | number | boolean>;

const SESSION_ENTRANCE_KEY = "gta6pr-entrance";

function post(body: string): void {
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (typeof navigator !== "undefined" && navigator.sendBeacon && navigator.sendBeacon("/api/_site/events", blob)) {
      return;
    }
  } catch {
    // fall through to fetch
  }
  try {
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // The event line is best-effort: it never blocks the page.
  }
}

export function reportEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  const at = new Date().toISOString();
  const path = window.location.pathname;
  const entry = { name, path, at };
  const win = window as unknown as { __shipsiteEvents?: unknown[] };
  if (!Array.isArray(win.__shipsiteEvents)) win.__shipsiteEvents = [];
  win.__shipsiteEvents.push(entry);
  const trimmed: EventProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    const serialized = String(value);
    trimmed[key] = serialized.length > 80 ? serialized.slice(0, 80) : value;
  }
  post(JSON.stringify({ name, path, props: trimmed }));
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
