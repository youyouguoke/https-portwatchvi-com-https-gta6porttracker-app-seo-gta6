// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - In production the Worker still answers its workers.dev address (that is
//   how QA and the owner always reach the current version). Once the site's
//   own domain serves, that address moves to the domain with a 301 on the
//   same path and query, so links and search ranking gather on one host.
//   The preview and dev Workers never redirect, and a request that already
//   arrives on the domain (apex or www) is served where it is.
export function domainRedirectFor(requestUrl, env) {
  if (!env || env.SHIPSITE_ENVIRONMENT !== "production") return null;
  const home = typeof env.NEXT_PUBLIC_SITE_URL === "string" ? env.NEXT_PUBLIC_SITE_URL.trim() : "";
  if (!home) return null;
  let url, target;
  try { url = new URL(requestUrl); target = new URL(home); } catch { return null; }
  const host = url.hostname.toLowerCase();
  const targetHost = target.hostname.toLowerCase();
  if (!targetHost || host === targetHost) return null;
  if (host !== "workers.dev" && !host.endsWith(".workers.dev")) return null;
  target.pathname = url.pathname;
  target.search = url.search;
  return target.toString();
}

// - In production a request that arrives on the twin of the canonical host
//   (www. when the canonical is the apex, or the apex when it is www.) is
//   moved to the canonical host with a 308, so one page has one address.
//   Only a plain public page path is moved: /api, sign-in, checkout,
//   payment and admin paths, and any request carrying an OAuth code, token
//   or session, are served where they arrive. The preview, a canonical host
//   that is not a plain https domain, or any other host is left alone.
export function publicHostRedirect(request, env) {
  if (!env || env.SHIPSITE_ENVIRONMENT !== "production" || !["GET", "HEAD"].includes(request.method)) return null;
  const url = new URL(request.url);
  let site;
  try { site = new URL(env.NEXT_PUBLIC_SITE_URL); } catch { return null; }
  if (site.protocol !== "https:" || site.port || site.pathname !== "/" || url.port || url.protocol !== "https:" ||
      !site.hostname.includes(".") || /(?:^|\.)(?:workers\.dev|pages\.dev|localhost)$/.test(site.hostname)) return null;
  const twin = site.hostname.startsWith("www.") ? site.hostname.slice(4) : "www." + site.hostname;
  if (url.hostname !== twin || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$|^\/(?:robots\.txt|sitemap\.xml)$/i.test(url.pathname) ||
      /\/(?:api|auth|oauth|callback|login|logout|sign-?in|sign-?up|account|billing|checkout|pay|payment|webhook|admin)(?:\/|$)/i.test(url.pathname) ||
      /(?:^|[?&])(?:code|token|state|session_id)=/i.test(url.search)) return null;
  url.hostname = site.hostname;
  return url.href;
}

// - A page of a new deploy can ask for a hashed stylesheet that an older
//   HTML (a tab opened before the deploy, a cached page) still names, and
//   the asset layer answers 404: the page renders unstyled. In production
//   every public hashed stylesheet that is served is kept in the edge Cache
//   API (marked X-Shipsite-Style), and a later 404 on the same URL answers
//   the kept copy. Only exactly that cached public CSS is restored; the
//   request must be a plain GET with no query, Authorization or Range, and
//   the preview never restores or keeps. The context is the Worker's: the
//   keep runs in waitUntil, so it never delays the response.
const RETAINED_STYLE_PATH = /^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i;
function isCss(response) { return /^text\/css\b/i.test(response?.headers?.get?.("Content-Type") ?? ""); }
export async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (!env || env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") || !RETAINED_STYLE_PATH.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && isCss(old)) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && isCss(response) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control") ?? "")) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// ---------------------------------------------------------------------------
// The site's own API: the contact form store and the event log. Both run on
// the D1 database bound as DB in wrangler.toml (one per environment), rate-
// limited per visitor (QA sends x-shipsite-qa-visit), pruned past 90 days.
// Unknown /api paths fall through to the normal asset flow, which serves the
// exported 404 page — a visitor who opens a backend address gets a page, not
// raw JSON. GET on these routes does the same.
// ---------------------------------------------------------------------------

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function apiResponse(body, status, env) {
  const headers = new Headers(JSON_HEADERS);
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  headers.set("X-Content-Type-Options", "nosniff");
  if (env && env.SHIPSITE_ENVIRONMENT === "preview") headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(JSON.stringify(body), { status, headers });
}

function requestId(prefix) {
  const id = crypto.randomUUID().replace(/-/g, "");
  return `${prefix}_${id.slice(0, 18)}`;
}

async function visitorKey(request) {
  // One-way: what is stored beside a message or an event is a hash of the
  // request's address, never the address itself (privacy: Contact form messages).
  const qa = request.headers.get("x-shipsite-qa-visit");
  const source = qa ?? request.headers.get("cf-connecting-ip") ?? "unknown";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`gta6-port-radar:${source}`),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

async function rateLimited(env, table, timeColumn, visitor, windowMinutes, limit) {
  if (!env.DB) return false;
  try {
    const cutoff = new Date(Date.now() - windowMinutes * 60000).toISOString();
    const row = await env.DB
      .prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE visitor = ? AND ${timeColumn} > ?`)
      .bind(visitor, cutoff)
      .first();
    return (row?.n ?? 0) >= limit;
  } catch {
    return false;
  }
}

// A transient D1 error used to throw out of the contact handler: the Worker
// died with an edge error and the visitor's message was gone, no row anywhere.
// The insert is now retried once after a short backoff; only a second failure
// returns false, which the contact route answers as a clean 503 the form
// shows as its failure state (never a silent "sent").
export async function insertWithRetry(env, sql, params) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await env.DB.prepare(sql).bind(...params).run();
      return true;
    } catch (error) {
      if (attempt === 0) {
        console.warn(`contact-insert-retry: ${error?.message ?? error}`);
        await new Promise((resolve) => setTimeout(resolve, 400));
      } else {
        console.error(`contact-insert-failed: ${error?.message ?? error}`);
      }
    }
  }
  return false;
}

async function pruneOld(env) {
  if (!env.DB) return;
  try {
    const cutoff = new Date(Date.now() - 90 * 86400000).toISOString();
    await env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?").bind(cutoff).run();
    await env.DB.prepare("DELETE FROM shipsite_contact_messages WHERE created_at < ?").bind(cutoff).run();
  } catch {
    // pruning is best-effort
  }
}

async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  if (url.pathname === "/api/health") return apiResponse({ ok: true }, 200, env);

  const isContact = url.pathname === "/api/_site/contact";
  const isEvents = url.pathname === "/api/_site/events";
  if (!isContact && !isEvents) return null;
  if (request.method !== "POST") return null; // a visitor opening the address gets the 404 page

  let body = null;
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const form = await request.formData();
      body = Object.fromEntries(form.entries());
    }
  } catch {
    return apiResponse({ error: "bad_request" }, 400, env);
  }
  if (!body || typeof body !== "object") return apiResponse({ error: "bad_request" }, 400, env);

  const visitor = await visitorKey(request);

  if (isContact) {
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 60) : "";
    const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : "/contact/";
    if (!message) return apiResponse({ error: "message_required" }, 400, env);
    if (message.length > 20000) return apiResponse({ error: "message_too_long" }, 400, env);
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return apiResponse({ error: "email_invalid" }, 400, env);
    }
    if (!env.DB) return apiResponse({ error: "storage_unavailable" }, 503, env);
    if (await rateLimited(env, "shipsite_contact_messages", "created_at", visitor, 60, 12)) {
      return apiResponse({ error: "rate_limited" }, 429, env);
    }
    const id = requestId("msg");
    const stored = await insertWithRetry(
      env,
      "INSERT INTO shipsite_contact_messages (id, path, payload, visitor, created_at) VALUES (?, ?, ?, ?, ?)",
      [id, path, JSON.stringify({ topic, message, email }), visitor, new Date().toISOString()],
    );
    // Only a stored row answers ok: a message the owner's inbox never
    // received must never read as sent (QA's re-check of ver_d787466f-d06
    // lost one contact message to a single D1 error and found no row).
    if (!stored) return apiResponse({ error: "storage_unavailable" }, 503, env);
    if (ctx && ctx.waitUntil) ctx.waitUntil(pruneOld(env));
    return apiResponse({ ok: true, id }, 200, env);
  }

  // /api/_site/events
  const name = typeof body.name === "string" ? body.name : "";
  if (!/^[a-z][a-z0-9_]{1,39}$/.test(name)) return apiResponse({ error: "invalid_name" }, 400, env);
  const path = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0, 200) : "/";
  const props = {};
  if (body.props && typeof body.props === "object" && !Array.isArray(body.props)) {
    for (const [key, value] of Object.entries(body.props)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        props[key.slice(0, 40)] = value;
      }
    }
  }
  if (!env.DB) return apiResponse({ ok: true, stored: false }, 200, env);
  if (await rateLimited(env, "shipsite_events", "occurred_at", visitor, 60, 120)) {
    return apiResponse({ error: "rate_limited" }, 429, env);
  }
  // The visit id the page sends (sid, only where the plan's mode links one); stored beside the count.
  const sid = typeof body.sid === "string" && /^[0-9a-f]{16}$/.test(body.sid) ? body.sid : "";
  const id = requestId("evt");
  const stored = await insertWithRetry(
    env,
    "INSERT INTO shipsite_events (id, name, path, props, visitor, sid, occurred_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, name, path, JSON.stringify(props), visitor, sid, new Date().toISOString()],
  );
  // A count nobody stored is a count lost: answer 503 so the kit keeps its record and nothing reads as measured.
  if (!stored) return apiResponse({ error: "storage_unavailable" }, 503, env);
  if (Math.random() < 0.05 && ctx && ctx.waitUntil) ctx.waitUntil(pruneOld(env));
  return apiResponse({ ok: true }, 200, env);
}

export default {
  async fetch(request, env, ctx) {
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) {
      const redirectHeaders = new Headers({ Location: secureUrl, "Cache-Control": "public, max-age=3600" });
      if (env.SHIPSITE_ENVIRONMENT === "preview") redirectHeaders.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(null, { status: httpsRedirectStatus(request.method), headers: redirectHeaders });
    }
    const domainUrl = domainRedirectFor(request.url, env);
    if (domainUrl) {
      const redirectHeaders = new Headers({ Location: domainUrl, "Cache-Control": "public, max-age=3600" });
      return new Response(null, { status: httpsRedirectStatus(request.method), headers: redirectHeaders });
    }
    const apiResponse = await handleApi(request, env, ctx);
    if (apiResponse) return apiResponse;
    const hostUrl = publicHostRedirect(request, env);
    if (hostUrl) {
      return new Response(null, { status: 308, headers: { Location: hostUrl, "Cache-Control": "public, max-age=3600" } });
    }
    const assetResponse = await env.ASSETS.fetch(request);
    // Awaited before the headers are read, so a restored stylesheet carries its own.
    const response = await retainedStyle(request, assetResponse, env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.SHIPSITE_ENVIRONMENT === "preview") headers.set("X-Robots-Tag", "noindex, nofollow");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};
