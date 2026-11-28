"use client";

import { useEffect } from "react";
import { reportEvent } from "@/lib/telemetry";

/** One page_view per load (a static site reloads on navigation), with the
 * entrance flag the plan's measurement asks for: first view of the session,
 * or a view that arrived from another host. */
export function PageView() {
  useEffect(() => {
    let entrance = true;
    try {
      const seen = window.sessionStorage.getItem("gta6pr-entrance");
      let refHost = "";
      if (document.referrer) {
        refHost = new URL(document.referrer).host;
      }
      entrance = !seen || (refHost !== "" && refHost !== window.location.host);
      window.sessionStorage.setItem("gta6pr-entrance", "1");
    } catch {
      entrance = true;
    }
    reportEvent("page_view", { route: window.location.pathname, entrance: entrance ? 1 : 0 });
  }, []);

  return null;
}
