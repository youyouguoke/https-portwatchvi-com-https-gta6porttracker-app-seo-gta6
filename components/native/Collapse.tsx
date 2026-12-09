"use client";

import { useEffect, useState, type ReactNode } from "react";

/** A disclosure. By default it starts closed in the exported HTML (so a
 * phone's first screen reads headline → tool), stands open on a desktop when
 * the comp draws it in full (deskOpen), and follows the viewport when it
 * changes size — a desktop page resized to a phone must not leave it open.
 * `alwaysOpen` renders the same content with no disclosure at all: visible in
 * the exported HTML at every width, so no words wait on a script, a click or
 * a scroll position to appear. */
export function Collapse({
  summary,
  children,
  className,
  deskOpen = true,
  alwaysOpen = false,
}: {
  summary: string;
  children: ReactNode;
  className?: string;
  deskOpen?: boolean;
  /** Render open with no folding: QA's content-invisible check holds that a
   * section must not keep words hidden until an interaction un-hides them. */
  alwaysOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (alwaysOpen) return;
    const mq = window.matchMedia("(min-width: 901px)");
    const apply = () => setOpen(mq.matches && deskOpen);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [deskOpen, alwaysOpen]);

  if (alwaysOpen) {
    return (
      <div className={"collapse always-open" + (className ? ` ${className}` : "")}>
        <h3 className="collapse-heading">{summary}</h3>
        <div className="collapse-inner">{children}</div>
      </div>
    );
  }

  return (
    <details className={"collapse" + (className ? ` ${className}` : "")} open={open}>
      <summary>{summary}</summary>
      <div className="collapse-inner">{children}</div>
    </details>
  );
}

/** The two-line lede on a phone: the full sentence stays in the document,
 * the phone clamps it to two lines until the visitor asks for the rest. */
export function LedeMore({ less, more }: { less: string; more: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <button
      type="button"
      className="lede-more"
      aria-expanded={expanded}
      aria-controls="answer-lede"
      onClick={() => setExpanded((value) => !value)}
    >
      {expanded ? less : more}
    </button>
  );
}
