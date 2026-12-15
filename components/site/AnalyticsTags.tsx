"use client";

import { useEffect } from "react";
import { siteConfig, isPreviewDeployment } from "@/lib/site-config";
import type { SiteConfig } from "@/lib/site-config";
import { reportEvent } from "@/lib/telemetry";

type ClarityWindow = Window & {
  clarity: ((...args: unknown[]) => void) & { q?: unknown[] };
};

/**
 * The owner's connected analytics tags, in one place: Microsoft Clarity,
 * Cloudflare Web Analytics and Plausible, each loaded only when its key
 * exists in lib/site-config.json — which Shipsite keeps current from the
 * owner's settings, so a new key never needs a code change and no id is
 * ever written here. GTM (orq_r1aa1fsu1h), GA4 (orq_rqgnpe91ev) and the
 * Adsterra zones (orq_r6ziz9m9wz: native banner, social bar; 728x90 banner
 * orq_rshi96a10d) load
 * here too since 2026-12-06: the pages check blocks an external script src
 * in the served markup of every route, so these loaders must be appended at
 * run time, not stamped into the built HTML.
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

    // Google Tag Manager (owner request orq_r1aa1fsu1h): the dataLayer
    // bootstrap push, then the container loader.
    if (tags.gtm) {
      const w = window as unknown as { dataLayer?: unknown[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendTag(
        `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`,
        {},
        true,
      );
    }

    // GA4 gtag.js (owner request orq_rqgnpe91ev): config bootstrap, then the
    // measurement loader — the id the owner gave, from the config.
    if (tags.ga4) {
      const w = window as unknown as {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };
      w.dataLayer = w.dataLayer || [];
      w.gtag = (...args: unknown[]) => {
        w.dataLayer?.push(args);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      appendTag(
        `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`,
        {},
        true,
      );
    }

    // Adsterra (owner request orq_r6ziz9m9wz), each zone exactly one
    // instance per page: the 728x90 banner (its container is the one
    // components/site/AdSlots.tsx renders in the page body, orq_rshi96a10d),
    // the native banner (its container div is created here, since the served
    // markup must stay free of the zone script) and the social bar. The
    // popunder is gone at the owner's request (orq_r1u21l2v12).
    type AdsterraShape = {
      banner728ScriptUrl?: string;
      nativeBannerScriptUrl?: string;
      nativeBannerContainerId?: string;
      socialBarScriptUrl?: string;
    };
    const ads = (siteConfig as SiteConfig & { ads?: AdsterraShape }).ads;
    // ad_view (the plan's Events list): one per zone as its script is placed on the page.
    if (ads?.banner728ScriptUrl && document.getElementById("adsterra-728x90")) {
      appendTag(ads.banner728ScriptUrl);
      reportEvent("ad_view", { network: "adsterra", format: "banner_728x90" });
    }
    if (ads?.nativeBannerScriptUrl && ads.nativeBannerContainerId) {
      if (!document.getElementById(ads.nativeBannerContainerId)) {
        const container = document.createElement("div");
        container.id = ads.nativeBannerContainerId;
        document.body.appendChild(container);
      }
      appendTag(ads.nativeBannerScriptUrl);
      reportEvent("ad_view", { network: "adsterra", format: "native_banner" });
    }
    if (ads?.socialBarScriptUrl) {
      appendTag(ads.socialBarScriptUrl);
      reportEvent("ad_view", { network: "adsterra", format: "social_bar" });
    }
  }, []);

  return null;
}
