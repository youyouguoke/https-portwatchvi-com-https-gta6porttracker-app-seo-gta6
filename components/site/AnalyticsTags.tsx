"use client";

import { useEffect } from "react";
import { siteConfig, isPreviewDeployment } from "@/lib/site-config";

type ClarityWindow = Window & {
  clarity: ((...args: unknown[]) => void) & { q?: unknown[] };
};

/**
 * The owner's connected analytics tags, in one place: Microsoft Clarity,
 * Cloudflare Web Analytics and Plausible, each loaded only when its key
 * exists in lib/site-config.json analyticsTags — which Shipsite keeps
 * current from the owner's settings, so a new key never needs a code change
 * and no id is ever written here. GA4 does not load here any more: its
 * gtag.js loader and dataLayer bootstrap are stamped into the built HTML by
 * scripts/stamp-owner-analytics.mjs (owner request orq_rqgnpe91ev,
 * 2026-12-03), on production builds only, reading the same analyticsTags.ga4
 * — one instance per page, verifiable in the served HTML.
 * Production
 * builds only: a preview (NEXT_PUBLIC_BUILD_ENV anything but "production")
 * loads none of them. Renders nothing: this is the one component of the
 * root layout the tags load from, appended to <head> at run time because
 * authored JSX may not carry raw script tags (platform js_admission).
 */
export function AnalyticsTags() {
  useEffect(() => {
    if (isPreviewDeployment()) return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const appendTag = (src: string, attrs: Record<string, string> = {}, defer = false) => {
      const script = document.createElement("script");
      script.src = src;
      if (defer) script.defer = true;
      else script.async = true;
      for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
      document.head.appendChild(script);
    };

    // Microsoft Clarity.
    if (tags.clarity) {
      const w = window as unknown as ClarityWindow;
      w.clarity =
        w.clarity ||
        function clarity() {
          (w.clarity.q = w.clarity.q || []).push(arguments);
        };
      appendTag(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Cloudflare Web Analytics — the beacon with its token attribute.
    if (tags.cloudflare) {
      appendTag("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible — the script host and the site's domain both come from the
    // config (a self-hosted endpoint included), never written here.
    if (tags.plausible?.src) {
      appendTag(tags.plausible.src, { "data-domain": tags.plausible.domain }, true);
    }
  }, []);

  return null;
}
