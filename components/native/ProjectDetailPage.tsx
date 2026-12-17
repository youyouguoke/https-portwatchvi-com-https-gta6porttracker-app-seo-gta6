import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import {
  benchmarksWithContext,
  changes,
  EVIDENCE_LABELS,
  leaderboard,
  projectById,
  projects,
  STAGE_LABELS,
} from "@/lib/tracker-data";
import { Breadcrumb, cardStyle, DetailSection, EvidenceChip, numStyle } from "./tracker-ui.tsx";
import CopyButton from "./CopyButton.tsx";

/** The host a benchmark's own source link points at (its repository, README or report). */
function sourceName(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "source";
  }
}

/** Project detail (PRD §5): one traceable data file per public project —
 * current state, evidence, benchmark records, full change history and the
 * sources behind every claim. All data from data/*.json at build time. */
export default function ProjectDetailPage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const fd = (value?: string) => formatDay(value, locale?.code ?? config.language);
  const slug = route.path.split("/").filter(Boolean).at(-1) ?? "";
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) return null;

  const benches = benchmarksWithContext.filter((bench) => bench.project_id === project.id);
  const events = changes
    .filter((event) => event.project_id === project.id)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
  const related = leaderboard.filter((entry) => entry.id !== project.id && entry.status === "active").slice(0, 4);
  const crumbs = [
    { label: "Tracker", href: "/" },
    { label: "Projects", href: "/projects/" },
    { label: project.name },
  ];
  const statusLabel =
    project.status === "taken-down" ? "Taken down" : project.status.charAt(0).toUpperCase() + project.status.slice(1);

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={project.last_verified_at} />
      <main id="main">
        <div className="container page-root">
          <Breadcrumb items={crumbs} />

          <section aria-labelledby="project-h1">
            <h1 id="project-h1">{project.name}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", margin: "12px 0" }}>
              <EvidenceChip level={project.evidence_level} />
              <span style={{ color: "var(--text-quiet)" }}>{EVIDENCE_LABELS[project.evidence_level]}</span>
              <span className="stamp stamp-checked">
                <time dateTime={project.last_verified_at}>Last verified {fd(project.last_verified_at)}</time>
              </span>
            </div>
          </section>

          <DetailSection id="overview" title="Project overview">
            <div style={{ ...cardStyle, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Current stage</div>
                <div style={{ fontWeight: 700, fontSize: 20 }}>{project.stage ? STAGE_LABELS[project.stage] : "Not confirmed"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</div>
                <div style={{ fontWeight: 700, fontSize: 20, color: project.status === "active" ? "var(--accent)" : project.status === "taken-down" ? "var(--warning)" : undefined }}>
                  {statusLabel}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Code</div>
                <div style={{ fontWeight: 600 }}>{project.code_availability}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Reported FPS</div>
                <div style={{ ...numStyle, fontWeight: 600 }}>{project.fps_text ?? "N/A"}</div>
              </div>
            </div>
            <p style={{ marginTop: 14 }}>
              <strong>Furthest confirmed point:</strong> {project.furthest_confirmed}
            </p>
            <p style={{ marginTop: 14 }}>
              Compare every public project&apos;s stage and evidence level on the <a href="/">GTA 6 PC port tracker</a>{" "}
              board.
            </p>
          </DetailSection>

          {project.detail?.statusPlain ? (
            <DetailSection id="status" title={project.detail.statusTitle ?? "Current status in plain words"}>
              <p style={{ marginTop: 0 }}>{renderCopy(project.detail.statusPlain)}</p>
            </DetailSection>
          ) : null}

          {project.detail ? (
            <DetailSection id="known" title={project.detail.knownTitle ?? "What is known"}>
              <p>Only points that appear in the site&apos;s own record or in its cited source are listed here. Each one says how firm it is.</p>
              <ul style={listStyle}>
                {project.detail.known.map((item) => (
                  <li key={item}>{renderCopy(item)}</li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          <DetailSection id="timeline" title="Development timeline">
            {events.length > 0 ? (
              <div style={{ display: "grid", gap: 0 }}>
                {events.map((event, index) => (
                  <div
                    key={event.event_id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "130px 1fr",
                      gap: 16,
                      padding: "14px 0",
                      borderTop: index === 0 ? "none" : "1px solid var(--line)",
                    }}
                  >
                    <span style={{ ...numStyle, color: "var(--text-quiet)" }}>{fd(event.event_date)}</span>
                    <div>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                          color: event.event_type === "taken_down" ? "var(--warning)" : "var(--accent)",
                          marginRight: 8,
                        }}
                      >
                        {event.event_type.replace(/_/g, " ")}
                      </span>
                      <EvidenceChip level={event.evidence_level} />
                      <p style={{ margin: "6px 0 4px" }}>
                        {event.previous_value ? (
                          <span style={{ color: "var(--text-quiet)" }}>{event.previous_value} → </span>
                        ) : null}
                        {event.new_value}
                      </p>
                      <a href={event.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>
                        Source
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  No dated changes on record yet. The first verified state change will appear here.
                </p>
              </div>
            )}
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              History is append-only: a new state never overwrites the record of the old one. A takedown or a
              vanished repository is a status change, not lost progress.
            </p>
          </DetailSection>

          <DetailSection id="benchmarks" title="Benchmark records">
            {benches.length > 0 ? (
              <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                      <th style={{ padding: "12px 16px" }}>Scene</th>
                      <th style={{ padding: "12px 16px" }}>GPU</th>
                      <th style={{ padding: "12px 16px" }}>Resolution</th>
                      <th style={{ padding: "12px 16px" }}>FPS</th>
                      <th style={{ padding: "12px 16px" }}>Evidence</th>
                      <th style={{ padding: "12px 16px" }}>Verified</th>
                      <th style={{ padding: "12px 16px" }}>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {benches.map((bench) => (
                      <tr key={bench.id} style={{ borderTop: "1px solid var(--line)" }}>
                        <td style={{ padding: "12px 16px" }}>
                          {bench.test_scene}
                          {bench.graphics_settings ? (
                            <span style={{ color: "var(--text-quiet)", fontSize: 13 }}> · {bench.graphics_settings}</span>
                          ) : null}
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {bench.gpu ? <a href={`/gpu-database/${bench.gpu.slug}/`}>{bench.gpu.model}</a> : "N/A"}
                        </td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <EvidenceChip level={bench.evidence_level} />
                        </td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{fd(bench.verified_at)}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <a href={bench.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>
                            {sourceName(bench.source_url)}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  No published FPS record for this project yet. A figure appears here only with its scene, hardware
                  and evidence level attached.
                </p>
              </div>
            )}
          </DetailSection>

          {project.detail ? (
            <>
              <DetailSection id="players" title={project.detail.playersTitle ?? "What this means for players"}>
                {project.detail.players.map((item) => (
                  <p key={item}>{renderCopy(item)}</p>
                ))}
              </DetailSection>
              <DetailSection id="watching" title={project.detail.watchingTitle ?? "Open questions / what we are watching"}>
                <p>Nothing below is answered yet. Each line turns into a dated timeline entry only when a source answers it.</p>
                <ul style={listStyle}>
                  {project.detail.watching.map((item) => (
                    <li key={item}>{renderCopy(item)}</li>
                  ))}
                </ul>
              </DetailSection>
            </>
          ) : null}

          {project.detail?.verified ? (
            <DetailSection id="verification" title="How this page verifies the project">
              <p>
                The same rules apply to every project on this site. The full definitions, including what each evidence
                level from E1 to E5 means, are in <a href="/methodology/">how this site verifies GTA 6 PC port claims</a>.
              </p>
              <ul style={listStyle}>
                {project.detail.verified.map((item) => (
                  <li key={item}>{renderCopy(item)}</li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          {project.detail ? (
            <DetailSection id="board-links" title="Where this project sits">
              <p style={{ margin: 0 }}>
                See it beside every other tracked build on the <a href="/projects/">GTA 6 PC port projects</a> board, or
                open today&apos;s <a href="/">gta 6 port tracker</a> for the live rows in every language.
              </p>
            </DetailSection>
          ) : null}

          <DetailSection id="sources" title="Source references">
            <div style={cardStyle}>
              <p style={{ marginTop: 0 }}>
                Every claim on this page traces to a dated, linkable source. The row&apos;s current label comes from:
              </p>
              <a href={project.source_url} target="_blank" rel="noopener noreferrer">
                {project.source_url}
              </a>
              <p style={{ color: "var(--text-quiet)", fontSize: 14, marginBottom: 0 }}>
                How sources are graded: <a href="/methodology/">the methodology</a>. Spot an error?{" "}
                <a href="/contact/">Report a correction</a> — it is reviewed the same day.
              </p>
              {BOARD_LINK_SLUGS.has(project.slug) ? (
                <p style={{ color: "var(--text-quiet)", fontSize: 14, marginBottom: 0 }}>
                  To see where this project stands against every other one, check today&apos;s{" "}
                  <a href="/">gta 6 port tracker</a> board.
                </p>
              ) : null}
            </div>
            <div style={{ ...cardStyle, marginTop: 14 }}>
              <h3 style={{ marginTop: 0, fontSize: 17 }}>Cite this snapshot</h3>
              <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
                This page is a dated record. Quote it with its verification date so readers can tell how fresh the
                claim is:
              </p>
              <p style={{ ...numStyle, fontSize: 14, background: "var(--surface-raised)", borderRadius: "var(--radius)", padding: "10px 14px" }}>
                {`GTA 6 Port Radar, "${project.name} — GTA 6 PC Port Status & History", verified ${project.last_verified_at}, https://gta6portradar.app/projects/${project.slug}/`}
              </p>
              <CopyButton
                text={`GTA 6 Port Radar, "${project.name} — GTA 6 PC Port Status & History", verified ${project.last_verified_at}, https://gta6portradar.app/projects/${project.slug}/`}
                label="Copy citation"
              />
            </div>
          </DetailSection>

          {related.length > 0 ? (
            <DetailSection id="related" title="Related projects">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                {related.map((entry) => (
                  <a key={entry.id} href={`/projects/${entry.slug}/`} style={{ ...cardStyle, textDecoration: "none", color: "inherit", display: "block" }}>
                    <div style={{ fontWeight: 700 }}>{entry.name}</div>
                    <div style={{ color: "var(--text-quiet)", fontSize: 14, marginTop: 4 }}>
                      {entry.stage ? STAGE_LABELS[entry.stage] : "Not confirmed"} · {entry.evidence_level}
                    </div>
                  </a>
                ))}
              </div>
            </DetailSection>
          ) : null}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}


const BOARD_LINK_SLUGS = new Set(["cgbj", "avatarmanz-victory-7900xtx", "victory-fork", "xcl"]);

const listStyle: React.CSSProperties = {
  margin: "10px 0 0",
  paddingInlineStart: 22,
  display: "grid",
  gap: 8,
  lineHeight: 1.6,
};

function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
