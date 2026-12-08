"use client";

import { Fragment, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { ThemeToggle } from "./ThemeToggle";
import { FreshnessStrip } from "./FreshnessStrip";
import { localeTag } from "@/lib/format";
import { PageView } from "./PageView";

/** Shared chrome. Desktop: brand + freshness on row one, the nav full-width
 * on row two — links, then the language dropdown and the theme pill right
 * after the About item (owner orq_r16ksawgw4: light mode after the language
 * switcher). Under 1200px the nav folds behind a Menu toggle, same in-drawer
 * order. The footer carries the trust groups and the non-affiliation
 * smallprint. */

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

const LANG_ARIA: Record<string, string> = {
  en: "Switch to English",
  zh: "切换到中文",
  de: "Auf Deutsch wechseln",
  es: "Cambiar a español",
  ru: "Переключиться на русский",
};

function LangMenu({ config, pathname }: { config: SiteConfig; pathname: string }) {
  const locales = config.locales ?? [];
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
  const current = entries.find((entry) => entry.current) ?? entries[0];

  // A zero-JS <details> dropdown (owner request orq_r1dxp62e1u): the closed
  // trigger names the language on screen, and the list stays in the SSR DOM
  // while closed, so crawlers and QA's replay still find all five languages
  // and a way back to English from any locale page. Native open/close works
  // before hydration and inside the phone drawer; the current language is
  // marked in the list, every entry a real link.
  return (
    <nav className="lang-menu" aria-label={LANG_ARIA[activeCode] ?? `Language: ${activeCode}`}>
      <details className="lang-drop">
        <summary lang={activeCode}>
          <span className="lang-trigger-label">{current.label}</span>
          <svg className="lang-chev" aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M2.5 4.5l3.5 3.5 3.5-3.5" />
          </svg>
        </summary>
        <ul className="lang-drop-list">
          {entries.map((entry) => (
            <li key={entry.code}>
              <a href={entry.href} hrefLang={entry.code} lang={entry.code} aria-current={entry.current ? "page" : undefined}>
                {entry.label}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}

export function SiteHeader({ config, currentPath, t, lastCheckedAt }: SiteHeaderProps) {
  // aria-current comes from the router's own pathname, so no page has to pass
  // its path down for the header to mark the current link.
  const pathname = usePathname() ?? currentPath ?? "";
  // Under 1200px the header folds the nav labels, the language dropdown and
  // the theme pill behind a Menu toggle: the seven labels plus the two
  // utility pills measure ~1050px, more than a 1024–1199 window can give
  // them. The stylesheet's <=1199 block owns the folded layout.
  // SSR and the first client render both start closed, so hydration never
  // mismatches.
  const [menuOpen, setMenuOpen] = useState(false);
  // Until React owns the Menu toggle, the stamped pre-hydration fallback in
  // scripts/stamp-owner-analytics.mjs opens the same drawer on tap (a probe
  // or a visitor on a slow first load taps Menu before hydration lands).
  // This flag, set once mounted, tells that fallback to stand down.
  useEffect(() => {
    document.documentElement.setAttribute("data-nav-hydrated", "1");
  }, []);
  const navItems: { label: string; href: string }[] = config.nav.map((item) => ({ ...item }));
  // orq_r1dxp62e1u: the language dropdown lives in the primary nav,
  // immediately after the About item, and the theme pill follows it
  // (orq_r16ksawgw4) inside one .bar-utils cluster that wraps as a unit —
  // the Russian labels run ~130px longer, and a lone wrapped theme pill
  // would strand on a second row. Every locale's projected nav keeps the
  // same About position, so the cluster follows it into each language's
  // header. A nav without About still gets it at its end.
  const aboutIndex = navItems.findIndex((item) => normalize(item.href) === "/about");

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
        <nav
          id="primary-nav"
          aria-label={t.primaryNav}
          onClick={(event) => {
            // A tap anywhere in the folded nav closes the drawer — except on
            // the language dropdown's own summary (closing there would swallow
            // the <details> toggle and strand the list inside the folded nav)
            // and the theme pill (a display flip should not shut the drawer the
            // visitor just opened). Tapping a language entry still closes it
            // (the link navigates).
            const el = event.target as Element | null;
            if (el?.closest?.(".lang-drop summary") || el?.closest?.(".theme-btn")) return;
            setMenuOpen(false);
          }}
        >
          {navItems.map((item, index) => (
            <Fragment key={item.href}>
              <a
                href={item.href}
                aria-current={normalize(pathname) === normalize(item.href) ? "page" : undefined}
              >
                {item.label}
              </a>
              {index === aboutIndex ? (
                // The cluster element keeps the two utility pills on one line
                // beside the links and lets them wrap as a unit when a
                // locale's labels run long.
                <span className="bar-utils">
                  <LangMenu config={config} pathname={pathname} />
                  <ThemeToggle t={t} />
                </span>
              ) : null}
            </Fragment>
          ))}
          {aboutIndex === -1 ? (
            <span className="bar-utils">
              <LangMenu config={config} pathname={pathname} />
              <ThemeToggle t={t} />
            </span>
          ) : null}
        </nav>
        <div className="bar-right">
          {lastCheckedAt ? <FreshnessStrip lastCheckedAt={lastCheckedAt} t={t} locale={localeTag(pathname)} /> : null}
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
        <div className="footer-cols">
          {groups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {note ? <p className="footer-note">{note}</p> : null}
      </div>
    </footer>
  );
}
