// The site's own in-page event line, plus the funnel leg to the owner's
// connected analytics. The owner decided on 2026-11-29 not to connect
// Shipsite's own statistics, so nothing is ever posted to the Worker or
// stored in D1 (the /api/_site/events route stays in worker.mjs; it
// answers, unused). reportEvent appends to window.__shipsiteEvents — the
// page's local line, readable in the browser — and then forwards the same
// event to the owner's connected Plausible (the script
// components/site/AnalyticsTags.tsx appends with data-domain
// gta6portradar.app, production builds only) as a custom window event: the
// plan's measurement contract sends task_start, task_complete and export to
// the analytics platform and the site's own record alike. page_view is the
// one exception — the Plausible script counts pageviews itself, and
// forwarding ours would double-count.

import { isPreviewDeployment, siteConfig } from "@/lib/site-config";

type EventProps = Record<string, string | number | boolean>;

type PlausibleFn = ((eventName: string, options?: { props?: Record<string, string> }) => void) & {
  q?: unknown[];
};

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
  if (name !== "page_view") forwardToPlausible(name, trimmed);
}

/**
 * Forward one event to the owner's connected Plausible as a custom window
 * event (window.plausible — the script AnalyticsTags.tsx appends carries
 * data-domain gta6portradar.app). Fires on production builds only, the same
 * gate the script itself loads behind, and only when the config carries the
 * plausible tag; never throws and never blocks the caller. Uses Plausible's
 * documented queue stub because the script loads asynchronously: an event
 * the visitor fires before the script arrives waits in window.plausible.q
 * and is drained by the script on load, so an early search-submit is not
 * dropped.
 */
function forwardToPlausible(name: string, props: EventProps): void {
  if (typeof window === "undefined" || isPreviewDeployment()) return;
  try {
    if (!siteConfig.analyticsTags?.plausible?.domain) return;
    const win = window as unknown as { plausible?: PlausibleFn };
    const plausible =
      win.plausible ??
      (win.plausible = function plausibleStub(...args: unknown[]) {
        const stub = plausibleStub as PlausibleFn;
        stub.q = stub.q || [];
        stub.q.push(args);
      } as PlausibleFn);
    const stringProps: Record<string, string> = {};
    for (const [key, value] of Object.entries(props)) stringProps[key] = String(value);
    plausible(name, { props: stringProps });
  } catch {
    // Analytics must never take the tool down with it: the local
    // __shipsiteEvents line above already recorded the event, so a failure
    // here (a blocked script, a storage error) is swallowed.
  }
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
