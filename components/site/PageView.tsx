"use client";

import { useEffect } from "react";
import { pageView } from "@/lib/shipsite-events";

/** One page_view per load (a static site reloads on navigation): the kit's pageView posts it to
 * /api/_site/events with `entrance` on a visit's first page (an arrival from another host, not a reload),
 * and the kit's own watcher reports the same step once, never twice. */
export function PageView() {
  useEffect(() => {
    pageView();
  }, []);

  return null;
}
