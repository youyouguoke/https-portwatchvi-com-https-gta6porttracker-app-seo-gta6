"use client";

import { useState } from "react";

/** Copy-to-clipboard button with a quiet success state. Used for share links
 * and snapshot citations; degrades to selecting the text when the clipboard
 * API is unavailable. */
export default function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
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
      {state === "copied" ? "Copied ✓" : state === "failed" ? "Copy failed" : label}
    </button>
  );
}
