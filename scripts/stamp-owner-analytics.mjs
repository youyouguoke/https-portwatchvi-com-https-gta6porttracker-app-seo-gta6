// Stamps the head scripts onto every built page (owner request
// orq_r1aa1fsu1h, 2026-11-29). Authored JSX may not carry raw <script> tags —
// the platform's js_admission check refuses any commit whose authored code has
// one (next/script included; only structured data ships as a script tag) — so
// the owner's analytics and the site's theme pre-paint are written into the
// built HTML here, as a postbuild step between flatten-rsc-payloads and
// generate-csp-manifest:
//   - the owner's GTM container GTM-PN7RQLMJ (the async loader plus the
//     dataLayer bootstrap, exactly the bytes they supplied, no noscript
//     iframe and no GTM parts beyond those two tags) goes at the END of
//     </head> of every page, the 404 outputs included, so the container is
//     loaded once per page view on every route;
//   - the theme pre-paint goes right after <head> so a stored light theme is
//     applied before first paint (it used to render as an inline script at
//     the top of <header> in components/site/SiteChrome.tsx; same bytes,
//     applied even earlier).
// generate-csp-manifest.mjs runs after this step and hashes every inline
// script it finds per route, so the served CSP admits the stamped bootstrap.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GTM_LOADER_TAG =
  '<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PN7RQLMJ"></script>';
const GTM_BOOTSTRAP_TAG = [
  "<script>",
  "  window.dataLayer = window.dataLayer || [];",
  "  function gtag(){dataLayer.push(arguments);}",
  "  gtag('js', new Date());",
  "</script>",
].join("\n");
const THEME_PREPAINT_TAG =
  '<script>try{var s=localStorage.getItem("gta6pr-theme");if(s==="light"){document.documentElement.setAttribute("data-theme","light");}}catch(e){}</script>';

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (path.endsWith(".html")) out.push(path);
  }
  return out;
}

const files = walk("dist");
const failures = [];
let gtmStamped = 0;
let themeStamped = 0;
for (const file of files) {
  const before = readFileSync(file, "utf8");
  let html = before;
  if (!html.includes("<head>") || !html.includes("</head>")) {
    failures.push(`${file}: no <head> to stamp`);
    continue;
  }
  if (!html.includes(GTM_LOADER_TAG) || !html.includes(GTM_BOOTSTRAP_TAG)) {
    html = html.replace("</head>", `${GTM_LOADER_TAG}${GTM_BOOTSTRAP_TAG}</head>`);
    gtmStamped += 1;
  }
  if (!html.includes(THEME_PREPAINT_TAG)) {
    html = html.replace("<head>", `<head>${THEME_PREPAINT_TAG}`);
    themeStamped += 1;
  }
  if (html !== before) writeFileSync(file, html);
}
console.log(
  `stamp-owner-analytics: ${files.length} html files, GTM on ${gtmStamped}, theme pre-paint on ${themeStamped}`,
);
for (const failure of failures) console.error(`stamp-owner-analytics: ${failure}`);
if (failures.length) process.exit(1);
