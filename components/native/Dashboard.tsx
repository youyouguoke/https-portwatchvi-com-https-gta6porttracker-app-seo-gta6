import type { CSSProperties } from "react";
import {
  benchmarksWithContext,
  changes,
  dataAsOf,
  EVIDENCE_LABELS,
  leaderboard,
  recentChanges,
  stageDistribution,
  stats,
  STAGE_LABELS,
  officialStatus,
  projects,
  type EvidenceLevel,
} from "@/lib/tracker-data";
import { formatDay } from "@/lib/format";

/** V2.0 dashboard modules (PRD §3, modules B–G). Every number is derived at
 * build time from data/*.json by lib/tracker-data.ts; a value that cannot be
 * computed renders as N/A, never as a placeholder. Server component: no
 * client JavaScript. */

const num: CSSProperties = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontVariantNumeric: "tabular-nums",
};

const card: CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "var(--radius)",
  padding: "20px 22px",
};

const sectionTitle: CSSProperties = { marginTop: 0 };

function evidenceChip(level: EvidenceLevel) {
  const color =
    level === "E1" || level === "E2" ? "var(--accent)" : level === "E3" || level === "E4" ? "var(--warning)" : "var(--text-quiet)";
  return (
    <span
      title={EVIDENCE_LABELS[level]}
      style={{
        ...num,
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

function StatCard({ label, value, note }: { label: string; value: number | null; note?: string }) {
  return (
    <div style={card}>
      <div style={{ ...num, fontSize: 34, fontWeight: 700, lineHeight: 1.1 }}>{value ?? "N/A"}</div>
      <div style={{ fontWeight: 600, marginTop: 4 }}>{label}</div>
      {note ? <div style={{ color: "var(--text-quiet)", fontSize: 14, marginTop: 4 }}>{note}</div> : null}
    </div>
  );
}

export default function Dashboard() {
  const maxStageCount = Math.max(1, ...stageDistribution.map((entry) => entry.count));
  const offLadder = projects.filter((project) => project.stage === null);
  const gpuBenchmarks = benchmarksWithContext.filter((bench) => bench.gpu !== null);

  return (
    <>
      {/* Module B — Overview Dashboard */}
      <section aria-labelledby="dash-overview" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-overview">The board in numbers</h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <StatCard label="Tracked projects" value={stats.trackedProjects} note="Public rows with a checkable state" />
          <StatCard
            label="Playable projects"
            value={stats.playableProjects}
            note="Confirmed playable or stable — none so far"
          />
          <StatCard
            label="Verified benchmarks"
            value={stats.verifiedBenchmarks}
            note="FPS records with primary or independent evidence"
          />
          <StatCard label="Updates, last 30 days" value={stats.recentUpdates} note={`Data as of ${formatDay(dataAsOf)}`} />
        </div>
      </section>

      {/* Module C — Stage distribution */}
      <section aria-labelledby="dash-stages" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-stages" style={sectionTitle}>
            Where projects stand on the ladder
          </h2>
        </div>
        <div style={card}>
          {stageDistribution.map(({ stage, count }) => (
            <div
              key={stage}
              style={{
                display: "grid",
                gridTemplateColumns: "110px 1fr 40px",
                alignItems: "center",
                gap: 12,
                padding: "7px 0",
              }}
            >
              <span style={{ fontWeight: 600 }}>{STAGE_LABELS[stage]}</span>
              <span
                role="img"
                aria-label={`${count} projects at ${STAGE_LABELS[stage]}`}
                style={{
                  height: 14,
                  borderRadius: 7,
                  background: "var(--surface-raised)",
                  overflow: "hidden",
                  display: "block",
                }}
              >
                <span
                  style={{
                    display: "block",
                    height: "100%",
                    width: `${(count / maxStageCount) * 100}%`,
                    background: stage === "gameplay" ? "var(--accent)" : "var(--control-edge)",
                    borderRadius: 7,
                  }}
                />
              </span>
              <span style={{ ...num, textAlign: "right" }}>{count}</span>
            </div>
          ))}
          <p style={{ color: "var(--text-quiet)", fontSize: 14, marginBottom: 0, marginTop: 12 }}>
            {offLadder.length > 0
              ? `${offLadder.length} further ${offLadder.length === 1 ? "project has" : "projects have"} no publicly confirmed rung (${offLadder
                  .map((project) => project.name)
                  .join(", ")}) — a takedown or a vanished repository is not a stage.`
              : "Every tracked project has a publicly confirmed rung."}
          </p>
        </div>
      </section>

      {/* Module D — Leaderboard */}
      <section aria-labelledby="dash-leaderboard" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-leaderboard" style={sectionTitle}>
            Project leaderboard
          </h2>
        </div>
        <div style={{ ...card, padding: 0, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                <th style={{ padding: "12px 16px" }}>Project</th>
                <th style={{ padding: "12px 16px" }}>Stage</th>
                <th style={{ padding: "12px 16px" }}>Evidence</th>
                <th style={{ padding: "12px 16px" }}>Last verified</th>
                <th style={{ padding: "12px 16px" }}>Reported FPS</th>
                <th style={{ padding: "12px 16px" }}></th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((project) => (
                <tr key={project.id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>{project.name}</td>
                  <td style={{ padding: "12px 16px" }}>
                    {project.stage ? STAGE_LABELS[project.stage] : <span style={{ color: "var(--text-quiet)" }}>Not confirmed</span>}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{evidenceChip(project.evidence_level)}</td>
                  <td style={{ padding: "12px 16px", ...num }}>{formatDay(project.last_verified_at)}</td>
                  <td style={{ padding: "12px 16px", ...num }}>{project.fps_text ?? "N/A"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <a href={`/projects/${project.slug}/`}>Details</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
          Ordered by confirmed stage, then evidence level, then verification date — never by an author&apos;s own
          percentage. Each project keeps its own page with the full change history.
        </p>
      </section>

      {/* Module E — Recent changes */}
      <section aria-labelledby="dash-changes" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-changes" style={sectionTitle}>
            Recent changes
          </h2>
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {recentChanges.slice(0, 5).map((event) => {
            const project = projects.find((entry) => entry.id === event.project_id);
            return (
              <article key={event.event_id} style={card}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
                  <span style={{ ...num, color: "var(--text-quiet)" }}>{formatDay(event.event_date)}</span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      color: event.event_type === "taken_down" ? "var(--warning)" : "var(--accent)",
                    }}
                  >
                    {event.event_type.replace(/_/g, " ")}
                  </span>
                  {evidenceChip(event.evidence_level)}
                </div>
                <p style={{ margin: "8px 0 4px" }}>
                  <strong>{project?.name ?? event.project_id}</strong> — {event.new_value}
                </p>
                <a href={event.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>
                  Source
                </a>
              </article>
            );
          })}
        </div>
        <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
          {changes.length} reviewed events on record. The full dated log lives on{" "}
          <a href="/changelog/">the changelog</a>.
        </p>
      </section>

      {/* Module F — GPU performance */}
      <section aria-labelledby="dash-gpu" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-gpu" style={sectionTitle}>
            GPU test records
          </h2>
        </div>
        {gpuBenchmarks.length > 0 ? (
          <>
            <div style={{ ...card, padding: 0, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                    <th style={{ padding: "12px 16px" }}>GPU</th>
                    <th style={{ padding: "12px 16px" }}>Project</th>
                    <th style={{ padding: "12px 16px" }}>Scene</th>
                    <th style={{ padding: "12px 16px" }}>Resolution</th>
                    <th style={{ padding: "12px 16px" }}>FPS</th>
                    <th style={{ padding: "12px 16px" }}>Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {gpuBenchmarks.map((bench) => (
                    <tr key={bench.id} style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "12px 16px", fontWeight: 600 }}>{bench.gpu ? <a href={`/gpu-database/${bench.gpu.slug}/`}>{bench.gpu.model}</a> : "N/A"}</td>
                      <td style={{ padding: "12px 16px" }}>{bench.project?.name}</td>
                      <td style={{ padding: "12px 16px" }}>{bench.test_scene}</td>
                      <td style={{ padding: "12px 16px", ...num }}>{bench.resolution ?? "N/A"}</td>
                      <td style={{ padding: "12px 16px", ...num }}>{bench.fps_text ?? "N/A"}</td>
                      <td style={{ padding: "12px 16px" }}>{evidenceChip(bench.evidence_level)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              These rows come from different projects, scenes and machines, so they are records, not a ranking.
              Direct GPU comparison only happens under identical conditions — same project, scene, resolution and
              settings — per <a href="/methodology/">the methodology</a>.
            </p>
          </>
        ) : (
          <div style={card}>
            <p style={{ margin: 0, color: "var(--text-quiet)" }}>
              No GPU-attributed benchmark records yet. Figures appear here only when a source names the hardware.
            </p>
          </div>
        )}
      </section>

      {/* Module G — Methodology summary */}
      <section aria-labelledby="dash-methodology" style={{ marginTop: 40 }}>
        <div style={{ ...card, borderLeft: "4px solid var(--accent)" }}>
          <h2 id="dash-methodology" style={{ ...sectionTitle, fontSize: 22 }}>
            How these numbers are made
          </h2>
          <p style={{ marginTop: 8 }}>
            Sources are checked daily by a person; every figure carries an evidence level and a check date.
            Automatic collection finds changes, AI drafts summaries, and a human approves anything that moves a
            project&apos;s state. Official status ({officialStatus.pc_announced ? "PC announced" : "no PC version announced"})
            and community progress are always reported separately.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 8 }}>
            {(Object.keys(EVIDENCE_LABELS) as EvidenceLevel[]).map((level) => (
              <span key={level} style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 14 }}>
                {evidenceChip(level)} {EVIDENCE_LABELS[level]}
              </span>
            ))}
          </p>
          <a href="/methodology/">Read the full methodology</a>
        </div>
      </section>
    </>
  );
}
