// The site's one measurement helper (owner-accounts.md "Events"): every event the plan names goes through here at
// the moment it happens, and from here to the platform kit's track (lib/shipsite-events.ts), which posts
// {name, path, props, sid} to /api/_site/events (the Worker stores it in shipsite_events), keeps the page's own
// record on window.__shipsiteEvents and, on production builds, sends the same event to the owner's connected
// analytics (GA4, Plausible, Clarity). The kit also reports the same steps itself when it sees no report of ours
// within a moment, so nothing counts twice and nothing is forgotten.
// Before the kit is called, the vendor queue stubs are in place: an event the visitor fires before a vendor's
// script has arrived waits in that vendor's queue and is sent when the script loads.
import { isPreviewDeployment, siteConfig } from "@/lib/site-config";
import { track } from "@/lib/shipsite-events";

type EventProps = Record<string, string | number | boolean>;

type PlausibleFn = ((eventName: string, options?: { props?: Record<string, string> }) => void) & {
  q?: unknown[];
};

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    clarity?: ClarityFn;
  }
}

/** The vendor queues (production builds only), so an early event is not lost while the scripts load. */
function ensureVendorQueues(): void {
  if (isPreviewDeployment()) return;
  try {
    if (siteConfig.analyticsTags?.plausible?.domain) {
      const win = window as unknown as { plausible?: PlausibleFn };
      win.plausible ??= function plausibleStub(...args: unknown[]) {
        const stub = plausibleStub as PlausibleFn;
        stub.q = stub.q || [];
        stub.q.push(args);
      } as PlausibleFn;
    }
    if (siteConfig.analyticsTags?.clarity && !window.clarity) {
      window.clarity = function clarityStubFn(...args: unknown[]) {
        const stub = clarityStubFn as ClarityFn;
        stub.q = stub.q || [];
        stub.q.push(args);
      } as ClarityFn;
    }
  } catch {
    // the kit still records and posts the event
  }
}

/** Report one plan event: task_start, task_complete, export, answer_view, source_open, correction_submit, ad_view. */
export function reportEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  ensureVendorQueues();
  const trimmed: EventProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    const serialized = String(value);
    trimmed[key] = serialized.length > 80 ? serialized.slice(0, 80) : value;
  }
  track(name, trimmed);
  // Clarity's recordings open filtered on the step (task_start, checkout): the kit marks the moment, this tags the visit.
  if (!isPreviewDeployment() && siteConfig.analyticsTags?.clarity) {
    try { window.clarity?.("set", "funnel_step", name); } catch { /* never blocks the page */ }
  }
}
