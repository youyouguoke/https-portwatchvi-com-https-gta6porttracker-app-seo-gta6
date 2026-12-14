import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { benchmarksWithContext, gpus, projects } from "@/lib/tracker-data";
import { Breadcrumb, cardStyle, DetailSection, EvidenceChip, numStyle } from "./tracker-ui.tsx";

/** GPU detail (PRD §6.3): one card per GPU model with every published record
 * that names it. Comparison is allowed only under identical conditions; since
 * no two current records share a project+scene+resolution, no ranking is
 * shown. */
export default function GpuDetailPage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const fd = (value?: string) => formatDay(value, locale?.code ?? config.language);
  const slug = route.path.split("/").filter(Boolean).at(-1) ?? "";
  const gpu = gpus.find((entry) => entry.slug === slug);
  if (!gpu) return null;

  const records = benchmarksWithContext.filter((bench) => bench.gpu_id === gpu.id);
  const testedProjects = [...new Map(records.filter((b) => b.project).map((b) => [b.project!.id, b.project!])).values()];
  const short = gpu.model.replace(/^GeForce\s+/, "");
  const testedIds = new Set(records.map((bench) => bench.project_id));
  const untestedProjects = projects.filter((project) => !testedIds.has(project.id));
  const otherGpus = gpus.filter((entry) => entry.id !== gpu.id);
  const crumbs = [
    { label: "Tracker", href: "/" },
    { label: "GPU database", href: "/gpu-database/" },
    { label: gpu.model },
  ];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={records[0]?.verified_at} />
      <main id="main">
        <div className="container page-root">
          <Breadcrumb items={crumbs} />

          <section aria-labelledby="gpu-h1">
            <h1 id="gpu-h1">{gpu.model}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </section>

          <DetailSection id="gpu-specs" title="GPU overview">
            <div style={{ ...cardStyle, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Manufacturer</div>
                <div style={{ fontWeight: 700 }}>{gpu.manufacturer}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Architecture</div>
                <div style={{ fontWeight: 700 }}>{gpu.architecture ?? "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>VRAM</div>
                <div style={{ ...numStyle, fontWeight: 700 }}>{gpu.vram_gb ? `${gpu.vram_gb} GB` : "N/A"}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>Records</div>
                <div style={{ ...numStyle, fontWeight: 700 }}>{records.length}</div>
              </div>
            </div>
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              Specification fields stay N/A until a checkable source records them — this database does not copy
              vendor spec sheets it has not verified against the test records.
            </p>
          </DetailSection>

          <DetailSection id="gpu-records" title="Benchmark records">
            {records.length > 0 ? (
              <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                      <th style={{ padding: "12px 16px" }}>Project</th>
                      <th style={{ padding: "12px 16px" }}>Scene</th>
                      <th style={{ padding: "12px 16px" }}>Settings</th>
                      <th style={{ padding: "12px 16px" }}>Resolution</th>
                      <th style={{ padding: "12px 16px" }}>FPS</th>
                      <th style={{ padding: "12px 16px" }}>Evidence</th>
                      <th style={{ padding: "12px 16px" }}>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((bench) => (
                      <tr key={bench.id} style={{ borderTop: "1px solid var(--line)" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                          {bench.project ? <a href={`/projects/${bench.project.slug}/`}>{bench.project.name}</a> : "N/A"}
                        </td>
                        <td style={{ padding: "12px 16px" }}>{bench.test_scene}</td>
                        <td style={{ padding: "12px 16px" }}>{bench.graphics_settings ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <EvidenceChip level={bench.evidence_level} />
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <a href={bench.source_url} target="_blank" rel="noopener noreferrer">
                            Source
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>No published records naming this GPU yet.</p>
              </div>
            )}
          </DetailSection>

          {testedProjects.length > 0 ? (
            <DetailSection id="tested-projects" title="Tested projects">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                {testedProjects.map((project) => (
                  <a key={project.id} href={`/projects/${project.slug}/`} style={{ ...cardStyle, textDecoration: "none", color: "inherit", display: "block" }}>
                    <div style={{ fontWeight: 700 }}>{project.name}</div>
                    <div style={{ color: "var(--text-quiet)", fontSize: 14, marginTop: 4 }}>
                      Last verified {fd(project.last_verified_at)}
                    </div>
                  </a>
                ))}
              </div>
            </DetailSection>
          ) : null}

          <DetailSection id="gpu-compare-note" title="Why there is no ranking here">
            <div style={{ ...cardStyle, borderLeft: "4px solid var(--warning)" }}>
              <p style={{ margin: 0 }}>
                These records come from different projects and scenes. A direct GPU comparison is published only
                when two records share the same project, scene, resolution, graphics settings and test method —
                none do yet, so this page shows records, not a ranking.
              </p>
            </div>
          </DetailSection>

          <DetailSection id="gpu-port-frame-rates" title={`${short} in each port project: measured frame rates (with verification date)`}>
            <p>
              {`This page tracks ${short} GTA 6 performance: every published record that names the ${short} in a GTA 6 port project, with the date each figure was last verified. A ${short} GTA 6 port figure is only listed when a source published it — none is estimated here. `}
              Read a <strong>{`GTA 6 port ${short} fps`}</strong> number with its project and scene: the same card runs at very
              different speeds in different port projects. For the plain-language answer, see{" "}
              <strong>{`the ${short} GTA 6 port frame rate`}</strong> card below, then its settings.
            </p>
            {records.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
                {records.map((bench) => (
                  <div key={bench.id} style={cardStyle}>
                    <div style={{ fontSize: 13, color: "var(--text-quiet)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {bench.project ? bench.project.name : "Unattributed project"}
                    </div>
                    <div style={{ ...numStyle, fontSize: 28, fontWeight: 700, margin: "6px 0" }}>{bench.fps_text ?? "N/A"}</div>
                    <div style={{ fontSize: 14 }}>
                      {bench.test_scene}
                      {bench.graphics_settings ? ` · ${bench.graphics_settings}` : ""}
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-quiet)", marginTop: 8 }}>
                      <a href={bench.source_url} target="_blank" rel="noopener noreferrer">
                        Source
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {records.length > 1 &&
            records.every((r) => r.evidence_level === records[0].evidence_level && r.verified_at === records[0].verified_at) ? (
              <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
                Both records: <EvidenceChip level={records[0].evidence_level} /> · Verified{" "}
                <time dateTime={records[0].verified_at}>{fd(records[0].verified_at)}</time>
              </p>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  There is no measured GTA 6 port frame rate for the {short} yet. Nothing on this page is an estimate.
                </p>
              </div>
            )}
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              A single {short} figure cannot be generalised: each one belongs to one project, in one scene, on one build.
            </p>
          </DetailSection>

          <DetailSection id="gpu-settings" title="Resolution and graphics settings">
            <p>
              The resolution and graphics settings behind each <strong>{short} GTA 6 port fps</strong> figure matter as
              much as the number itself. They are shown exactly as the source recorded them; where the source published
              nothing, the field reads N/A rather than a guess.
            </p>
            <div className="ss-scroll" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                    <th style={{ padding: "12px 16px" }}>Project</th>
                    <th style={{ padding: "12px 16px" }}>Scene</th>
                    <th style={{ padding: "12px 16px" }}>Graphics settings</th>
                    <th style={{ padding: "12px 16px" }}>Resolution</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length > 0 ? (
                    records.map((bench) => (
                      <tr key={bench.id} style={{ borderTop: "1px solid var(--line)" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                          {bench.project ? <a href={`/projects/${bench.project.slug}/`}>{bench.project.name}</a> : "N/A"}
                        </td>
                        <td style={{ padding: "12px 16px" }}>{bench.test_scene}</td>
                        <td style={{ padding: "12px 16px" }}>{bench.graphics_settings ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "12px 16px" }} colSpan={4}>
                        N/A — no record for this card yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </DetailSection>

          <DetailSection id="gpu-no-data" title="Which projects have no data for this card yet">
            <p>
              Most tracked GTA 6 port projects have published no {short} figure at all. For each project below there is
              no measured {short} GTA 6 port frame rate on record — not a low one, none. A missing figure says nothing
              about how the project runs on this card; it only says nobody has published a test.
            </p>
            {untestedProjects.length > 0 ? (
              <p style={{ margin: 0 }}>
                {untestedProjects.map((project, i) => (
                  <span key={project.id}>
                    {i > 0 && (i === untestedProjects.length - 1 ? " and " : ", ")}
                    <a href={`/projects/${project.slug}/`}>{project.name}</a>
                    {project.fps_text ? ` (published figure on other hardware: ${project.fps_text})` : ""}
                  </span>
                ))}
                {untestedProjects.length === 1 ? " has" : " have"} published no measured {short} figure.
              </p>
            ) : (
              <p style={{ margin: 0 }}>Every tracked project has at least one {short} record.</p>
            )}
          </DetailSection>

          <DetailSection id="gpu-evidence" title="Where these numbers come from (evidence levels)">
            <p>
              Each figure carries an evidence level, from E1 (primary public evidence) to E5 (unconfirmed). A{" "}
              {short} number tagged E4 is a community or third-party report: worth knowing, not yet re-checked by an
              independent test. How the levels are defined and how a figure moves between them is on the{" "}
              <a href="/methodology/">methodology page</a>.
            </p>
            <p style={{ marginBottom: 0 }}>
              <a className="btn-primary" href="/methodology/">
                How this site grades evidence
              </a>
            </p>
          </DetailSection>

          <DetailSection id="gpu-switch-card" title="Switch card: other GPU pages">
            <p>Each tested card has its own page with the same sections. Compare records only where the project, scene and settings match.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {otherGpus.map((other) => {
                const count = benchmarksWithContext.filter((bench) => bench.gpu_id === other.id).length;
                return (
                  <a key={other.id} href={`/gpu-database/${other.slug}/`} style={{ ...cardStyle, textDecoration: "none", color: "inherit", display: "block" }}>
                    <div style={{ fontWeight: 700 }}>{other.model}</div>
                    <div style={{ color: "var(--text-quiet)", fontSize: 14, marginTop: 4 }}>
                      {count} published record{count === 1 ? "" : "s"}
                    </div>
                  </a>
                );
              })}
              <a href="/gpu-database/" style={{ ...cardStyle, textDecoration: "none", color: "inherit", display: "block" }}>
                <div style={{ fontWeight: 700 }}>All GPUs</div>
                <div style={{ color: "var(--text-quiet)", fontSize: 14, marginTop: 4 }}>The full GPU database</div>
              </a>
            </div>
          </DetailSection>

          <DetailSection id="gpu-can-i-run-it" title="Can my PC run it: back to the checker">
            <p>
              If you are weighing a {short} against another card, or asking whether your own PC can run a GTA 6 port,
              the checker gives an answer from your parts and the records above.
            </p>
            <p style={{ marginBottom: 0 }}>
              <a className="btn-primary" href="/can-i-run-it/">
                Check my PC
              </a>
            </p>
          </DetailSection>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}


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
