"use client";

import { useState } from "react";
import type { TrackerProject } from "@/lib/tracker-data";
import { EVIDENCE_LABELS, STAGE_LABELS } from "@/lib/tracker-data";
import { EvidenceChip, cardStyle, numStyle } from "./tracker-ui.tsx";

/** Side-by-side project comparison (PRD Phase 4). Fields only — FPS values
 * carry the non-comparability warning because no two projects share a test
 * scene, machine and resolution. */

type Props = { projects: TrackerProject[] };

const FIELDS: { key: string; label: string; render: (p: TrackerProject) => React.ReactNode }[] = [
  { key: "stage", label: "Confirmed stage", render: (p) => (p.stage ? STAGE_LABELS[p.stage] : "Not confirmed") },
  {
    key: "evidence",
    label: "Evidence level",
    render: (p) => (
      <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <EvidenceChip level={p.evidence_level} /> {EVIDENCE_LABELS[p.evidence_level]}
      </span>
    ),
  },
  { key: "status", label: "Status", render: (p) => p.status },
  { key: "code", label: "Code availability", render: (p) => p.code_availability },
  { key: "furthest", label: "Furthest confirmed point", render: (p) => p.furthest_confirmed },
  { key: "fps", label: "Reported FPS *", render: (p) => <span style={numStyle}>{p.fps_text ?? "N/A"}</span> },
  { key: "verified", label: "Last verified", render: (p) => <span style={numStyle}>{p.last_verified_at}</span> },
  {
    key: "link",
    label: "Full record",
    render: (p) => <a href={`/projects/${p.slug}/`}>View project page →</a>,
  },
];

export default function CompareTool({ projects }: Props) {
  const [selected, setSelected] = useState<string[]>([projects[0]?.slug ?? "", projects[1]?.slug ?? ""].filter(Boolean));

  const toggle = (slug: string) => {
    setSelected((current) =>
      current.includes(slug) ? current.filter((entry) => entry !== slug) : current.length < 3 ? [...current, slug] : current,
    );
  };

  const chosen = selected
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is TrackerProject => Boolean(project));

  return (
    <section aria-label="Project comparison" style={{ margin: "28px 0" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {projects.map((project) => {
          const active = selected.includes(project.slug);
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => toggle(project.slug)}
              aria-pressed={active}
              className={active ? "btn-primary" : "btn-secondary"}
              style={{ minHeight: 38, padding: "6px 14px", fontSize: 14, cursor: "pointer" }}
            >
              {project.name}
            </button>
          );
        })}
      </div>
      <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>Pick up to three projects.</p>

      {chosen.length >= 2 ? (
        <>
          <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                  <th style={{ padding: "12px 16px" }}></th>
                  {chosen.map((project) => (
                    <th
                      key={project.id}
                      scope="col"
                      style={{ padding: "12px 16px", color: "var(--text)", fontSize: 16, whiteSpace: "nowrap", minWidth: 200 }}
                    >
                      {project.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FIELDS.map((field) => (
                  <tr key={field.key} style={{ borderTop: "1px solid var(--line)" }}>
                    <td style={{ padding: "12px 16px", color: "var(--text-quiet)", fontSize: 14, whiteSpace: "nowrap" }}>
                      {field.label}
                    </td>
                    {chosen.map((project) => (
                      <td key={project.id} style={{ padding: "12px 16px", verticalAlign: "top" }}>
                        {field.render(project)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
            * FPS figures come from different machines, scenes and settings. They describe each project&apos;s own
            record and are <strong>not</strong> comparable across columns — the comparison rule lives in{" "}
            <a href="/methodology/">the methodology</a>.
          </p>
        </>
      ) : (
        <div style={cardStyle}>
          <p style={{ margin: 0, color: "var(--text-quiet)" }}>Select at least two projects to compare.</p>
        </div>
      )}
    </section>
  );
}
