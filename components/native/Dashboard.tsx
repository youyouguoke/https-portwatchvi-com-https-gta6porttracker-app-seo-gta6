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
import { formatMessage } from "@/lib/ui-strings";
import { displayLabel, ns } from "@/lib/native-i18n";
import type { SiteLocale } from "@/lib/site-config";

/** V2.0 dashboard modules (PRD §3, modules B–G). Every number is derived at
 * build time from data/*.json by lib/tracker-data.ts; a value that cannot be
 * computed renders as N/A, never as a placeholder. Server component: no
 * client JavaScript. UI strings come from lib/native-i18n.ts by locale. */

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

/** Routes that exist in the locale get the prefix; everything else (detail
 * pages, which stay English in V1) keeps its primary href. */
const LOCALE_ROUTES = new Set(["/", "/projects/", "/gpu-database/", "/methodology/", "/is-it-safe/", "/can-i-run-it/", "/pc-release-date/", "/changelog/", "/about/", "/contact/", "/privacy/", "/terms/"]);
function localeHref(locale: SiteLocale | undefined, path: string): string {
  return locale && LOCALE_ROUTES.has(path) ? `/${locale.code}${path}` : path;
}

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

export default function Dashboard({ locale }: { locale?: SiteLocale }) {
  const s = ns(locale).dashboard;
  const n = ns(locale);
  const fd = (value?: string) => formatDay(value, locale?.code);
  const stageName = (stage: string) => displayLabel(n.stages, stage);
  const maxStageCount = Math.max(1, ...stageDistribution.map((entry) => entry.count));
  const offLadder = projects.filter((project) => project.stage === null);
  const gpuBenchmarks = benchmarksWithContext.filter((bench) => bench.gpu !== null);

  return (
    <>
      {/* Module B — Overview Dashboard */}
      <section aria-labelledby="dash-overview" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-overview">{s.title}</h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
          }}
        >
          <StatCard label={s.trackedProjects} value={stats.trackedProjects} note={s.trackedNote} />
          <StatCard
            label={s.playableProjects}
            value={stats.playableProjects}
            note={s.playableNote}
          />
          <StatCard
            label={s.verifiedBenchmarks}
            value={stats.verifiedBenchmarks}
            note={s.benchmarksNote}
          />
          <StatCard label={s.updates30} value={stats.recentUpdates} note={formatMessage(s.dataAsOf, { date: fd(dataAsOf) })} />
        </div>
      </section>

      {/* Module C — Stage distribution */}
      <section aria-labelledby="dash-stages" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-stages" style={sectionTitle}>
            {s.ladderTitle}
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
              <span style={{ fontWeight: 600 }}>{STAGE_LABELS[stage] && stageName(stage)}</span>
              <span
                role="img"
                aria-label={formatMessage(s.projectsAtStage, { count, stage: stageName(stage) })}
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
              ? formatMessage(offLadder.length === 1 ? s.offLadderOne : s.offLadderOther, {
                  count: offLadder.length,
                  names: offLadder.map((project) => project.name).join(", "),
                })
              : s.allConfirmed}
          </p>
        </div>
      </section>

      {/* Module D — Leaderboard */}
      <section aria-labelledby="dash-leaderboard" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-leaderboard" style={sectionTitle}>
            {s.leaderboardTitle}
          </h2>
        </div>
        <div style={{ ...card, padding: 0, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                <th style={{ padding: "12px 16px" }}>{s.colProject}</th>
                <th style={{ padding: "12px 16px" }}>{s.colStage}</th>
                <th style={{ padding: "12px 16px" }}>{s.colEvidence}</th>
                <th style={{ padding: "12px 16px" }}>{s.colLastVerified}</th>
                <th style={{ padding: "12px 16px" }}>{s.colReportedFps}</th>
                <th style={{ padding: "12px 16px" }}></th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((project) => (
                <tr key={project.id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>{project.name}</td>
                  <td style={{ padding: "12px 16px" }}>
                    {project.stage ? stageName(project.stage) : <span style={{ color: "var(--text-quiet)" }}>{s.notConfirmed}</span>}
                  </td>
                  <td style={{ padding: "12px 16px" }}>{evidenceChip(project.evidence_level)}</td>
                  <td style={{ padding: "12px 16px", ...num }}>{fd(project.last_verified_at)}</td>
                  <td style={{ padding: "12px 16px", ...num }}>{project.fps_text ?? "N/A"}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <a href={`/projects/${project.slug}/`}>{s.details}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
          {s.leaderboardNote}
        </p>
      </section>

      {/* Module E — Recent changes */}
      <section aria-labelledby="dash-changes" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-changes" style={sectionTitle}>
            {s.recentChanges}
          </h2>
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {recentChanges.slice(0, 5).map((event) => {
            const project = projects.find((entry) => entry.id === event.project_id);
            return (
              <article key={event.event_id} style={card}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
                  <span style={{ ...num, color: "var(--text-quiet)" }}>{fd(event.event_date)}</span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      color: event.event_type === "taken_down" ? "var(--warning)" : "var(--accent)",
                    }}
                  >
                    {displayLabel(n.changeTypes, event.event_type)}
                  </span>
                  {evidenceChip(event.evidence_level)}
                </div>
                <p style={{ margin: "8px 0 4px" }}>
                  <strong>{project?.name ?? event.project_id}</strong> — {event.new_value}
                </p>
                <a href={event.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>
                  {s.source}
                </a>
              </article>
            );
          })}
        </div>
        <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
          {formatMessage(s.changesOnRecord, { count: changes.length })}{" "}
          <a href={localeHref(locale, "/changelog/")}>{s.theChangelog}</a>.
        </p>
      </section>

      {/* Module F — GPU performance */}
      <section aria-labelledby="dash-gpu" style={{ marginTop: 40 }}>
        <div className="section-head">
          <h2 id="dash-gpu" style={sectionTitle}>
            {s.gpuTitle}
          </h2>
        </div>
        {gpuBenchmarks.length > 0 ? (
          <>
            <div style={{ ...card, padding: 0, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                    <th style={{ padding: "12px 16px" }}>{s.colGpu}</th>
                    <th style={{ padding: "12px 16px" }}>{s.colProject}</th>
                    <th style={{ padding: "12px 16px" }}>{s.colScene}</th>
                    <th style={{ padding: "12px 16px" }}>{s.colResolution}</th>
                    <th style={{ padding: "12px 16px" }}>{s.colFps}</th>
                    <th style={{ padding: "12px 16px" }}>{s.colEvidence}</th>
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
              {s.gpuNote}{" "}
              <a href={localeHref(locale, "/methodology/")}>{s.theMethodology}</a>.
            </p>
          </>
        ) : (
          <div style={card}>
            <p style={{ margin: 0, color: "var(--text-quiet)" }}>
              {s.gpuEmpty}
            </p>
          </div>
        )}
      </section>

      {/* Module G — Methodology summary */}
      <section aria-labelledby="dash-methodology" style={{ marginTop: 40 }}>
        <div style={{ ...card, borderLeft: "4px solid var(--accent)" }}>
          <h2 id="dash-methodology" style={{ ...sectionTitle, fontSize: 22 }}>
            {s.methodTitle}
          </h2>
          <p style={{ marginTop: 8 }}>
            {formatMessage(s.methodBody, {
              status: officialStatus.pc_announced ? s.pcAnnounced : s.noPcAnnounced,
            })}
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 8 }}>
            {(Object.keys(EVIDENCE_LABELS) as EvidenceLevel[]).map((level) => (
              <span key={level} style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 14 }}>
                {evidenceChip(level)} {displayLabel(n.evidenceLevels, level)}
              </span>
            ))}
          </p>
          <a href={localeHref(locale, "/methodology/")}>{s.readMethodology}</a>
        </div>
      </section>
    </>
  );
}
