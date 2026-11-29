// The owner's own Google Analytics tag (owner request orq_r1aa1fsu1h,
// 2026-11-29): their Google Tag Manager container, kept here so every
// <head> that stamps it renders the same bytes. components/PageRenderer.tsx
// puts both tags at the end of its <head> on every authored route and
// app/not-found.tsx does the same in its hand-written head, so the 404 page
// is measured too. This is the site's only analytics: the owner said
// explicitly to add their own GTM container and nothing else — no noscript
// iframe, no extra GTM parts, and Shipsite's own telemetry
// (lib/telemetry.ts) stays inert.
export const GTM_SCRIPT_SRC = "https://www.googletagmanager.com/gtm.js?id=GTM-PN7RQLMJ";

// The data-layer bootstrap exactly as the owner supplied it, two-space
// indentation included. Rendered as a plain JSX string child — authored
// code never uses raw-HTML injection, and React 19 renders script text
// children raw (the snippet holds no character React would escape), so
// the served <script> carries it byte-verbatim. The CSP manifest hashes
// the inline tag per route (scripts/generate-csp-manifest.mjs) and
// *.googletagmanager.com is already on the script-src allowlist.
export const GTM_INLINE_SCRIPT = [
  "  window.dataLayer = window.dataLayer || [];",
  "  function gtag(){dataLayer.push(arguments);}",
  "  gtag('js', new Date());",
].join("\n");
