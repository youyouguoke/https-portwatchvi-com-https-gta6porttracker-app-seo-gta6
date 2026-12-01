"use client";

import { useEffect, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

const THEME_KEY = "gta6pr-theme";

/** Manual dark/light display preference (T13/P9). The theme is display-only:
 * it never enters analytics or any stored profile beyond this browser. The
 * pre-paint stamp has already set data-theme (dark is this site's identity,
 * so only a stored "light" flips it); this control flips it live.
 *
 * UI: a segmented pill showing both modes at once — the active side sits on
 * the accent thumb, so the current state reads without hovering. */
export function ThemeToggle({ t }: { t: UiStrings }) {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.getAttribute("data-theme") === "light");
  }, []);

  function apply(nextLight: boolean) {
    setLight(nextLight);
    try {
      document.documentElement.setAttribute("data-theme", nextLight ? "light" : "dark");
      window.localStorage.setItem(THEME_KEY, nextLight ? "light" : "dark");
    } catch {
      // Storage can be unavailable (private mode); the toggle still works live.
    }
  }

  const label = light ? t.themeSwitchDark : t.themeSwitchLight;
  return (
    <button
      type="button"
      className="theme-switch"
      role="switch"
      aria-checked={light}
      aria-label={label}
      title={label}
      onClick={() => apply(!light)}
    >
      <span className="theme-switch-thumb" data-pos={light ? "right" : "left"} aria-hidden="true" />
      <span className="theme-switch-opt" data-active={!light} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" fill="currentColor" />
        </svg>
      </span>
      <span className="theme-switch-opt" data-active={light} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <line x1="12" y1="2.5" x2="12" y2="5" />
            <line x1="12" y1="19" x2="12" y2="21.5" />
            <line x1="2.5" y1="12" x2="5" y2="12" />
            <line x1="19" y1="12" x2="21.5" y2="12" />
            <line x1="5.3" y1="5.3" x2="7" y2="7" />
            <line x1="17" y1="17" x2="18.7" y2="18.7" />
            <line x1="5.3" y1="18.7" x2="7" y2="17" />
            <line x1="17" y1="7" x2="18.7" y2="5.3" />
          </g>
        </svg>
      </span>
    </button>
  );
}
