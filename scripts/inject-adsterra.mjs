#!/usr/bin/env node
// Installs the owner's Adsterra units (owner request orq_r6ziz9m9wz) into the
// exported HTML at the exact spots the network requires, once per page:
//   - Popunder:   <script data-cfasync="false" src="…abscloud.org…"></script>
//                 as the last tag immediately before </head>.
//   - Social Bar: <script data-cfasync="false" src="…bauval.org/14…"></script>
//                 as the last tag immediately above </body>.
// Both live here rather than in the page JSX because Next's document
// serializer appends its own bootstrap/flight scripts at the end of <head> and
// <body>, so a JSX-rendered tag can never be the literal last element on the
// page. These two are plain external loaders (no inline code), so injecting
// them after serialization cannot affect hydration.
//
// The native banner's loader and container live in the page JSX
// (components/site/NativeAdSlot.tsx) — they sit mid-document (after the main
// content, before the footer), which is inside the hydrated tree, so they must
// exist in the serialized payload too. This script only guarantees their exact
// owner-specified attribute order in the served bytes and moves the loader
// back beside its container if React hoisted it into <head>.
//
// Only .html files under dist/ are touched: sitemap.xml, robots.txt, llms*.txt
// and every other non-HTML output carry none of this. Idempotent: a page is
// left with exactly one of each unit even if the script runs twice.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

async function listHtmlFiles(directory, relativePath, out) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const childRelative = relativePath ? `${relativePath}/${entry.name}` : entry.name;
    if (entry.isDirectory()) await listHtmlFiles(join(directory, entry.name), childRelative, out);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) out.push(childRelative);
  }
  return out;
}

const config = JSON.parse(await readFile(join("lib", "site-config.json"), "utf8"));
const ads = config.ads ?? {};
if (!ads.popunderSrc || !ads.socialBarSrc || !ads.nativeBanner?.scriptSrc || !ads.nativeBanner?.containerId) {
  console.warn("inject-adsterra: lib/site-config.json has no complete ads record — nothing injected");
  process.exit(0);
}

const POPUNDER = `<script data-cfasync="false" src="${ads.popunderSrc}"></script>`;
const SOCIAL_BAR = `<script data-cfasync="false" src="${ads.socialBarSrc}"></script>`;
const NATIVE_EXACT = `<script async fetchpriority="high" data-cfasync="false" src="${ads.nativeBanner.scriptSrc}"></script>`;
const NATIVE_CONTAINER = `<div id="${ads.nativeBanner.containerId}"></div>`;
const nativeLoaderTag = new RegExp(`<script[^>]*src="${ads.nativeBanner.scriptSrc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>\\s*</script>`, "g");

const distRoot = process.argv[2] ?? "dist";
const files = await listHtmlFiles(distRoot, "", []);
let popunderCount = 0;
let socialBarCount = 0;
let nativeFixed = 0;

for (const relative of files) {
  const file = join(distRoot, ...relative.split("/"));
  let html = await readFile(file, "utf8");
  const before = html;

  // Popunder: last tag immediately before </head>, once per page.
  if (!html.includes(POPUNDER)) {
    const at = html.lastIndexOf("</head>");
    if (at < 0) throw new Error(`${relative}: no </head> found`);
    html = html.slice(0, at) + POPUNDER + html.slice(at);
    popunderCount += 1;
  }

  // Social Bar: last tag immediately above </body>, once per page (after
  // Next's flight payload scripts, which the serializer appends last).
  if (!html.includes(SOCIAL_BAR)) {
    const at = html.lastIndexOf("</body>");
    if (at < 0) throw new Error(`${relative}: no </body> found`);
    html = html.slice(0, at) + SOCIAL_BAR + html.slice(at);
    socialBarCount += 1;
  }

  // Native banner: keep the loader in the exact owner form, directly followed
  // by its container div. If React hoisted the async loader into <head>, the
  // serialized payload still expects it inside the ad slot, so move the served
  // copy back there — the payload order is unchanged, hydration matches.
  if (html.includes(NATIVE_CONTAINER)) {
    let moved = true;
    while (moved) {
      moved = false;
      for (const match of [...html.matchAll(nativeLoaderTag)]) {
        const tag = match[0];
        const tagAt = match.index;
        const isExactAndAdjacent = tag === NATIVE_EXACT && html.startsWith(NATIVE_CONTAINER, tagAt + tag.length);
        if (isExactAndAdjacent) continue;
        html = html.slice(0, tagAt) + html.slice(tagAt + tag.length);
        const containerAt = html.indexOf(NATIVE_CONTAINER);
        if (containerAt < 0) throw new Error(`${relative}: native banner container lost`);
        html = html.slice(0, containerAt) + NATIVE_EXACT + html.slice(containerAt);
        nativeFixed += 1;
        moved = true;
        break;
      }
    }
  }

  if (html !== before) await writeFile(file, html);
}

console.log(
  `inject-adsterra: ${files.length} html pages — popunder on ${popunderCount}, social bar on ${socialBarCount}, native loader normalized on ${nativeFixed}`,
);
