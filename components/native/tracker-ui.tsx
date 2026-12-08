import type { CSSProperties } from "react";
import { EVIDENCE_LABELS, type EvidenceLevel } from "@/lib/tracker-data";

/** Shared presentation bits for the tracker detail pages (project / GPU). */

export const numStyle: CSSProperties = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontVariantNumeric: "tabular-nums",
};

export const cardStyle: CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "var(--radius)",
  padding: "20px 22px",
};

export function EvidenceChip({ level }: { level: EvidenceLevel }) {
  const color =
    level === "E1" || level === "E2" ? "var(--accent)" : level === "E3" || level === "E4" ? "var(--warning)" : "var(--text-quiet)";
  return (
    <span
      title={EVIDENCE_LABELS[level]}
      style={{
        ...numStyle,
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 999,
        border: `1.5px solid ${color}`,
        color,
        fontSize: 13,
        whiteSpace: "nowrap",
      }}
    >
      {level}
    </span>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: "var(--text-quiet)", marginBottom: 18 }}>
      {items.map((item, index) => (
        <span key={item.label}>
          {index > 0 ? <span style={{ margin: "0 8px" }}>/</span> : null}
          {item.href ? <a href={item.href}>{item.label}</a> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function breadcrumbJsonLd(items: { label: string; href?: string }[], origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${origin}${item.href}` } : {}),
    })),
  };
}

export function DetailSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 36 }}>
      <div className="section-head">
        <h2 id={id} style={{ marginTop: 0 }}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
