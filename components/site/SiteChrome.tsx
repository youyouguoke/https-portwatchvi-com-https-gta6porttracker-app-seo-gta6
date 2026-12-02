"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { ThemeToggle } from "./ThemeToggle";
import { FreshnessStrip } from "./FreshnessStrip";
import { PageView } from "./PageView";

/** Shared chrome. The header keeps one short row of links close to the brand
 * (the comp's arrangement), the freshness stamp on the tracker, the theme
 * control on the far right; the footer carries the trust groups and the
 * non-affiliation smallprint. */

// The theme pre-paint used to render as an inline <script> at the top of
// <header> (sets data-theme="light" from localStorage before first paint).
// Authored JSX may not carry raw script tags (platform js_admission), so the
// same bytes are now stamped right after <head> on every built page by
// scripts/stamp-owner-analytics.mjs — same effect, applied even earlier.

export type SiteHeaderProps = {
  config: SiteConfig;
  currentPath?: string;
  t: UiStrings;
  lastCheckedAt?: string;
};

/** Trailing-slash-insensitive path compare: routes are "/contact/", the
 * router's pathname may arrive as "/contact". */
const normalize = (path: string) => (path.replace(/\/+$/, "") || "/");

/** Header language menu: a dropdown after the last nav item listing every
 * language; each entry links the twin of the current page in that language
 * when it exists (else that language's home). */
const LANG_ARIA: Record<string, string> = {
  en: "Switch to English",
  es: "Cambiar a Español",
  ru: "Переключить на русский",
  zh: "切换到中文",
  de: "Auf Deutsch wechseln",
};
const LANG_SHORT: Record<string, string> = { en: "EN", es: "ES", ru: "RU", zh: "中文", de: "DE" };

function LangMenu({ config, pathname }: { config: SiteConfig; pathname: string }) {
  const locales = config.locales ?? [];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);
  if (!locales.length) return null;

  const segments = (pathname || "/").split("/").filter(Boolean);
  const active = locales.find((entry) => entry.code === segments[0]) ?? null;
  const base = normalize(active ? `/${segments.slice(1).join("/")}` : pathname || "/");
  const primaryLang = config.language || "en";

  const entries: { code: string; label: string; href: string; current: boolean }[] = [
    { code: primaryLang, label: "English", href: base === "/" ? "/" : `${base}/`, current: !active },
    ...locales.map((entry) => {
      const twin = entry.routes.find((route) => normalize(route.path) === base);
      return {
        code: entry.code,
        label: entry.label,
        href: twin ? `/${entry.code}${base === "/" ? "/" : `${base}/`}` : `/${entry.code}/`,
        current: active?.code === entry.code,
      };
    }),
  ];
  const activeCode = active?.code ?? primaryLang;

  return (
    <details
      ref={ref}
      className="lang-menu"
      open={open}
      onClick={(event) => event.stopPropagation()}
    >
      <summary
        aria-label={LANG_ARIA[activeCode] ?? `Language: ${activeCode}`}
        aria-expanded={open}
        onClick={(event) => {
          event.preventDefault();
          setOpen((value) => !value);
        }}
      >
        {LANG_SHORT[activeCode] ?? activeCode.toUpperCase()}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true" style={{ marginLeft: 5 }}>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <ul>
        {entries.map((entry) => (
          <li key={entry.code}>
            <a
              href={entry.href}
              hrefLang={entry.code}
              lang={entry.code}
              aria-current={entry.current ? "true" : undefined}
              onClick={() => setOpen(false)}
            >
              {entry.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function SiteHeader({ config, currentPath, t, lastCheckedAt }: SiteHeaderProps) {
  // aria-current comes from the router's own pathname, so no page has to pass
  // its path down for the header to mark the current link.
  const pathname = usePathname() ?? currentPath ?? "";
  // The phone header folds the nav labels behind a Menu toggle (QA
  // chrome:nav: six labels cannot share one readable row at 375px). SSR and
  // the first client render both start closed, so hydration never mismatches.
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems: { label: string; href: string }[] = config.nav.map((item) => ({ ...item }));

  return (
    <header className={menuOpen ? "bar nav-open" : "bar"}>
      <PageView />
      <a className="skip-link" href="#main">{t.skipToContent}</a>
      <div className="container bar-inner">
        <a className="brand" href="/" aria-label={config.brandName}>
          <img
            className="brand-logo"
            src={config.brandLogo ?? "/brand/logo.svg"}
            alt=""
            width={30}
            height={30}
          />
          <span className="brand-name">{config.brandName}</span>
        </a>
        <nav id="primary-nav" aria-label={t.primaryNav} onClick={() => setMenuOpen(false)}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={normalize(pathname) === normalize(item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
          <LangMenu config={config} pathname={pathname} />
        </nav>
        <div className="bar-right">
          {lastCheckedAt ? <FreshnessStrip lastCheckedAt={lastCheckedAt} t={t} /> : null}
          <ThemeToggle t={t} />
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
              </svg>
            )}
            <span className="menu-label">{menuOpen ? t.closeMenu : t.openMenu}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const groups = config.footerGroups ?? [];
  const note = config.footerNote ?? "";
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-brand">
          <a className="brand" href="/" aria-label={config.brandName}>
            <img className="brand-logo" src={config.brandLogo ?? "/brand/logo.svg"} alt="" width={26} height={26} />
            <span className="brand-name">{config.brandName}</span>
          </a>
          <p className="footer-tagline">Track the progress. Verify the evidence. Understand the performance.</p>
        </div>
        <div className="footer-cols">
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        {note ? <p className="footer-note">{note}</p> : null}
      </div>
    </footer>
  );
}
