"use client";

import { useState } from "react";

/** Copy-to-clipboard button with a quiet success state. Used for share links
 * and snapshot citations; degrades gracefully when the clipboard API is
 * unavailable. Labels come from the caller so they follow the page locale. */
export default function CopyButton({
  text,
  label = "Copy link",
  copiedLabel = "Copied ✓",
  failedLabel = "Copy failed",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="btn-secondary"
      style={{ minHeight: 36, padding: "6px 14px", fontSize: 14, cursor: "pointer" }}
    >
      {state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label}
    </button>
  );
}
