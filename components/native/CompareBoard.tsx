import type { TrackerProject } from "@/lib/tracker-data";
import { projects } from "@/lib/tracker-data";
import { cardStyle, EvidenceChip, numStyle } from "./tracker-ui.tsx";

/** The live board on /compare/: every tracked project with its furthest
 * progress, reported frame rate and hardware, evidence level and check date,
 * each name linking back to its project page. Values come only from the
 * canonical data snapshot — nothing is written by hand here. */

const th = { padding: "12px 16px", textAlign: "left" as const, color: "var(--text-quiet)", fontSize: 14, whiteSpace: "nowrap" as const };
const td = { padding: "12px 16px", verticalAlign: "top" as const, borderTop: "1px solid var(--line)" };

function wrap(children: React.ReactNode) {
  return (
    <div data-tool-output="" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>{children}</table>
    </div>
  );
}

export function CompareBoard() {
  return wrap(
    <>
      <thead>
        <tr>
          <th style={th}>Project</th>
          <th style={th}>Progress</th>
          <th style={th}>Frame rate and hardware</th>
          <th style={th}>Evidence</th>
          <th style={th}>Checked</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => (
          <tr key={p.id}>
            <td style={td}>
              <a href={`/projects/${p.slug}/`}>{p.name}</a>
            </td>
            <td style={td}>{p.furthest_confirmed}</td>
            <td style={{ ...td, ...numStyle }}>{p.fps_text ?? "N/A"}</td>
            <td style={{ ...td, whiteSpace: "nowrap" }}>
              <EvidenceChip level={p.evidence_level} />
            </td>
            <td style={{ ...td, ...numStyle, whiteSpace: "nowrap" }}>{p.last_verified_at}</td>
          </tr>
        ))}
      </tbody>
    </>,
  );
}

export function CompareStatus() {
  return wrap(
    <>
      <thead>
        <tr>
          <th style={th}>Project</th>
          <th style={th}>Code</th>
          <th style={th}>Status</th>
          <th style={th}>Last checked</th>
          <th style={th}>Source</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => (
          <tr key={p.id}>
            <td style={td}>
              <a href={`/projects/${p.slug}/`}>{p.name}</a>
            </td>
            <td style={td}>{p.code_availability}</td>
            <td style={td}>{p.status}</td>
            <td style={{ ...td, ...numStyle, whiteSpace: "nowrap" }}>{p.last_verified_at}</td>
            <td style={td}>
              <a href={p.source_url} target="_blank" rel="nofollow noopener">
                Open source ↗
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </>,
  );
}

export type { TrackerProject };
