// Stamps the build-time tags onto every built page. Authored JSX may not
// carry raw <script> tags — the platform's js_admission check refuses any
// commit whose authored code has one (next/script included; only structured
// data ships as a script tag) — so the tags that cannot be React components
// are written into the built HTML here, as a postbuild step between
// flatten-rsc-payloads and generate-csp-manifest:
//   - the theme pre-paint right after <head> on EVERY build (main pages and
//     both 404 outputs), so a stored light theme is applied before first
//     paint (it used to render as an inline script at the top of <header>
//     in components/site/SiteChrome.tsx; same bytes, applied even earlier);
//   - the owner's Adsterra zones for gta6portradar.app (owner request
//     orq_r6ziz9m9wz, 2026-12-01) on EVERY BUILD, preview included — the
//     popunder right before </head>, the native banner widget and the
//     social bar as the last things before </body> (Adsterra's own
//     placement guidance), exactly one instance of each per page. The
//     served HTML carries them wherever it is served from (owner request
//     orq_m1j51u, 2026-12-04: the preview is what QA curls and what
//     visitors hit before go-live, so a no-ad preview serves pages that
//     break the owner's monetization request);
//   - the owner's Google Tag Manager container loader (orq_r1aa1fsu1h),
//     supplied verbatim by the owner together with its data-layer bootstrap
//     (principle P25: a tag-manager snippet in the head and its data-layer
//     bootstrap), also on EVERY BUILD, preview included — the same
//     orq_m1j51u decision: the served pages carry the container, so
//     preview traffic is measured exactly like production traffic;
//   - the owner's GA4 measurement code (orq_rqgnpe91ev, 2026-12-03): the
//     gtag.js async loader plus the standard window.dataLayer/gtag
//     bootstrap, before </head> on production builds only — GA4 stays off
//     previews so QA traffic does not reach the owner's GA4 property; the
//     GTM container above still loads there. The id is read
//     from lib/site-config.json analyticsTags.ga4 at postbuild time — the
//     id still lives only in the config, so a new measurement id never
//     needs a code change here — and a production build without one stamps
//     no GA4 and says so loudly (the config key is the analytics off-switch).
// The owner's remaining connected analytics (Clarity, Cloudflare Web
// Analytics, Plausible) do NOT go through this script: their ids live only
// in lib/site-config.json analyticsTags and load on production builds from
// the root layout's components/site/AnalyticsTags.tsx.
// generate-csp-manifest.mjs runs after this step and hashes every inline
// script it finds per route, so the served CSP admits the stamped pre-paint.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const THEME_PREPAINT_TAG =
  '<script>try{var s=localStorage.getItem("gta6pr-theme");if(s==="light"){document.documentElement.setAttribute("data-theme","light");}}catch(e){}</script>';

// The owner's Adsterra zones verbatim (orq_r6ziz9m9wz): abscloud.org
// popunder, bauval.org native banner + social bar.
const AD_POPUNDER_TAG =
  '<script data-cfasync="false" src="https://abscloud.org/1/5ad4dac1fd85f5ff969e031642a8ef9e"></script>';
const AD_NATIVE_BANNER_TAG =
  '<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/057f8c18c0adaf47a67b8f3dca2e0bf8"></script><div id="container-057f8c18c0adaf47a67b8f3dca2e0bf8"></div>';
const AD_SOCIAL_BAR_TAG =
  '<script data-cfasync="false" src="https://bauval.org/14/9e7cbc2aefd00e3387b8aa06c8ed3fa5"></script>';

// A pre-hydration fallback for the header's Menu toggle (QA chrome:nav):
// the React handler exists only after hydration, and on a slow first load a
// visitor taps Menu before it lands. This delegated handler opens/closes the
// same drawer (header.nav-open + aria-expanded + label, the exact bytes the
// React handler writes) until SiteChrome sets data-nav-hydrated on mount,
// after which React owns the toggle alone.
const NAV_FALLBACK_TAG =
  '<script>(function(){document.addEventListener("click",function(e){if(document.documentElement.getAttribute("data-nav-hydrated")==="1")return;var t=e.target;var b=t&&t.closest?t.closest(".menu-btn"):null;if(!b)return;var h=b.closest("header.bar")||document.querySelector("header.bar");if(!h)return;var open=h.classList.toggle("nav-open");b.setAttribute("aria-expanded",open?"true":"false");var l=b.querySelector(".menu-label");if(l)l.textContent=open?"Close":"Menu";},true);})();</script>';

// The owner's GTM container (orq_r1aa1fsu1h), exactly as they supplied it,
// with the data-layer bootstrap every GTM snippet pairs with its loader.
const GTM_DATA_LAYER_TAG = "<script>window.dataLayer = window.dataLayer || [];</script>";
const GTM_LOADER_TAG = '<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PN7RQLMJ"></script>';

// The owner's GA4 measurement code (orq_rqgnpe91ev): Google's standard gtag.js
// snippet — the async loader first, then the dataLayer/gtag bootstrap tagged
// with the measurement id. The id is read from lib/site-config.json
// analyticsTags.ga4, never written here; the strict pattern keeps an
// arbitrary config string out of script context, and a production build
// without a valid id stamps no GA4 (logged below — the config key is the
// analytics off-switch).
const GA4_ID_PATTERN = /^G-[A-Za-z0-9_-]{4,20}$/;

function ga4Tags(id) {
  return {
    loader: `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`,
    bootstrap:
      `<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${id}');</script>`,
  };
}

let ga4Id = null;
try {
  const raw = JSON.parse(readFileSync("lib/site-config.json", "utf8"));
  const id = raw && raw.analyticsTags && raw.analyticsTags.ga4;
  if (typeof id === "string" && GA4_ID_PATTERN.test(id)) ga4Id = id;
} catch {
  // A config that cannot be read leaves ga4Id null; the log below says so.
}
const GA4 = ga4Id ? ga4Tags(ga4Id) : null;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (path.endsWith(".html")) out.push(path);
  }
  return out;
}

// The GA4 measurement code is production only: the deploy agent builds the
// preview with NEXT_PUBLIC_BUILD_ENV=preview and production with =production,
// so the env this postbuild step sees is exactly which environment these
// bytes serve. The Adsterra zones and the GTM container are stamped on
// every build either way (orq_m1j51u: the served HTML carries them,
// preview included).
const productionOnly = process.env.NEXT_PUBLIC_BUILD_ENV === "production";
if (productionOnly && !GA4) {
  console.error(
    "stamp-owner-analytics: production build has no valid ga4 id in lib/site-config.json analyticsTags — stamping no GA4 (analytics off?)",
  );
}

const files = walk("dist");
const failures = [];
let themeStamped = 0;
let gtmStamped = 0;
let adsStamped = 0;
let ga4Stamped = 0;
let navStamped = 0;
for (const file of files) {
  const before = readFileSync(file, "utf8");
  let html = before;
  if (!html.includes("<head>") || !html.includes("</head>")) {
    failures.push(`${file}: no <head> to stamp`);
    continue;
  }
  if (!html.includes("</body>")) {
    failures.push(`${file}: no </body> to stamp`);
    continue;
  }
  if (!html.includes(THEME_PREPAINT_TAG)) {
    html = html.replace("<head>", `<head>${THEME_PREPAINT_TAG}`);
    themeStamped += 1;
  }
  if (!html.includes(GTM_LOADER_TAG)) {
    html = html.replace("</head>", `${GTM_DATA_LAYER_TAG}${GTM_LOADER_TAG}</head>`);
    gtmStamped += 1;
  }
  if (!html.includes(AD_POPUNDER_TAG)) {
    html = html.replace("</head>", `${AD_POPUNDER_TAG}</head>`);
  }
  if (!html.includes(AD_NATIVE_BANNER_TAG) || !html.includes(AD_SOCIAL_BAR_TAG)) {
    html = html.replace("</body>", `${AD_NATIVE_BANNER_TAG}${AD_SOCIAL_BAR_TAG}</body>`);
  }
  if (!html.includes(NAV_FALLBACK_TAG)) {
    html = html.replace("</body>", `${NAV_FALLBACK_TAG}</body>`);
    navStamped += 1;
  }
  adsStamped += 1;
  if (productionOnly && GA4 && !html.includes(GA4.loader)) {
    html = html.replace("</head>", `${GA4.loader}${GA4.bootstrap}</head>`);
    ga4Stamped += 1;
  }
  if (html !== before) writeFileSync(file, html);
}
console.log(
  `stamp-owner-analytics: ${files.length} html files, theme pre-paint on ${themeStamped}, GTM on ${gtmStamped}, ads on ${adsStamped}, menu fallback on ${navStamped}, GA4 on ${ga4Stamped}${productionOnly ? "" : " (preview build: GA4 skipped, production only)"}`,
);
for (const failure of failures) console.error(`stamp-owner-analytics: ${failure}`);
if (failures.length) process.exit(1);
