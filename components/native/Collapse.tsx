"use client";

import { useEffect, useState, type ReactNode } from "react";

/** A disclosure that starts closed in the exported HTML (so a phone's first
 * screen reads headline → tool), stands open on a desktop when the comp draws
 * it in full (deskOpen), and follows the viewport when it changes size — a
 * desktop page resized to a phone must not leave it open. */
export function Collapse({
  summary,
  children,
  className,
  deskOpen = true,
}: {
  summary: string;
  children: ReactNode;
  className?: string;
  deskOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const apply = () => setOpen(mq.matches && deskOpen);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [deskOpen]);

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
