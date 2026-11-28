"use client";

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

const THEME_PREPAINT =
  'try{var s=localStorage.getItem("gta6pr-theme");if(s==="light"){document.documentElement.setAttribute("data-theme","light");}}catch(e){}';

export type SiteHeaderProps = {
  config: SiteConfig;
  currentPath?: string;
  t: UiStrings;
  lastCheckedAt?: string;
};

/** Trailing-slash-insensitive path compare: routes are "/contact/", the
 * router's pathname may arrive as "/contact". */
const normalize = (path: string) => (path.replace(/\/+$/, "") || "/");

export function SiteHeader({ config, currentPath, t, lastCheckedAt }: SiteHeaderProps) {
  // aria-current comes from the router's own pathname, so no page has to pass
  // its path down for the header to mark the current link.
  const pathname = usePathname() ?? currentPath ?? "";
  const navItems: { label: string; href: string }[] = config.nav.map((item) => ({ ...item }));
  const routes = config.routes as { path: string; navLabel?: string }[];
  const contactRoute = routes.find((route) => route.path === "/contact/");
  if (contactRoute && !navItems.some((item) => item.href === "/contact/")) {
    navItems.push({ label: contactRoute.navLabel ?? "Contact", href: "/contact/" });
  }

  return (
    <header className="bar">
      <script dangerouslySetInnerHTML={{ __html: THEME_PREPAINT }} />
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
        <nav aria-label={t.primaryNav}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={normalize(pathname) === normalize(item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="bar-right">
          {lastCheckedAt ? <FreshnessStrip lastCheckedAt={lastCheckedAt} t={t} /> : null}
          <ThemeToggle t={t} />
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
