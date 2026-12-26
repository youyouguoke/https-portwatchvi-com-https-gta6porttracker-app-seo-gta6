import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { ns } from "@/lib/native-i18n";
import { formatDay } from "@/lib/format";
import { benchmarksWithContext, dataAsOf, gpus, projects } from "@/lib/tracker-data";
import { Breadcrumb, cardStyle, DetailSection, EvidenceChip, numStyle } from "./tracker-ui";

/** GPU database index (PRD §6): the GPU models named in published port test
 * records, every record with its conditions and evidence. Records, never a
 * cross-project ranking. */
export default function GpuDatabasePage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const fd = (value?: string) => formatDay(value, locale?.code ?? config.language);
  const g = ns(locale).gpuDb;
  const allBenchmarks = benchmarksWithContext;
  const gpuBenchmarks = allBenchmarks.filter((bench) => bench.gpu !== null);
  const recent = [...allBenchmarks].sort((a, b) => b.verified_at.localeCompare(a.verified_at)).slice(0, 5);
  const crumbs = [
    { label: "Tracker", href: "/" },
    { label: "GPU database" },
  ];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={dataAsOf} />
      <main id="main">
        <div className="container page-root">
          <Breadcrumb items={crumbs} />

          <section aria-labelledby="gpu-db-h1">
            <h1 id="gpu-db-h1">{content.h1}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </section>

          <DetailSection id="gpu-directory" title="GPU directory">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
              {gpus.map((gpu) => {
                const records = allBenchmarks.filter((bench) => bench.gpu_id === gpu.id);
                const testedProjects = new Set(records.map((bench) => bench.project_id)).size;
                return (
                  <a key={gpu.id} href={`/gpu-database/${gpu.slug}/`} style={{ ...cardStyle, textDecoration: "none", color: "inherit", display: "block" }}>
                    <div style={{ color: "var(--text-quiet)", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {gpu.manufacturer}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 20, marginTop: 2 }}>{gpu.model}</div>
                    <div style={{ marginTop: 8, fontSize: 14 }}>
                      <span style={numStyle}>{records.length}</span> record{records.length === 1 ? "" : "s"} ·{" "}
                      <span style={numStyle}>{testedProjects}</span> project{testedProjects === 1 ? "" : "s"} tested
                    </div>
                    <div style={{ color: "var(--text-quiet)", fontSize: 13, marginTop: 6 }}>
                      Architecture {gpu.architecture ?? "N/A"} · VRAM {gpu.vram_gb ? `${gpu.vram_gb} GB` : "N/A"}
                    </div>
                  </a>
                );
              })}
            </div>
          </DetailSection>
          <p>
            For frame-rate ranges by graphics card and settings, see our{" "}
            <a className="quiet-link" href="/performance/">gta 6 pc port performance</a> guide, or answer{" "}
            <a className="quiet-link" href="/can-i-run-it/">can i run gta 6 port</a> on your own card.
          </p>

          <DetailSection id="all-records" title="All GPU-attributed records">
            {gpuBenchmarks.length > 0 ? (
              <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: "var(--text-quiet)", fontSize: 14 }}>
                      <th style={{ padding: "12px 16px" }}>GPU</th>
                      <th style={{ padding: "12px 16px" }}>{g.colProject}</th>
                      <th style={{ padding: "12px 16px" }}>{g.colScene}</th>
                      <th style={{ padding: "12px 16px" }}>{g.colResolution}</th>
                      <th style={{ padding: "12px 16px" }}>FPS</th>
                      <th style={{ padding: "12px 16px" }}>{g.colEvidence}</th>
                      <th style={{ padding: "12px 16px" }}>Verified</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gpuBenchmarks.map((bench) => (
                      <tr key={bench.id} style={{ borderTop: "1px solid var(--line)" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 600 }}>
                          <a href={`/gpu-database/${bench.gpu!.slug}/`}>{bench.gpu!.model}</a>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {bench.project ? <a href={`/projects/${bench.project.slug}/`}>{bench.project.name}</a> : "N/A"}
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {bench.test_scene}
                          {bench.graphics_settings ? (
                            <span style={{ color: "var(--text-quiet)", fontSize: 13 }}> · {bench.graphics_settings}</span>
                          ) : null}
                        </td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <EvidenceChip level={bench.evidence_level} />
                        </td>
                        <td style={{ padding: "12px 16px", ...numStyle }}>{fd(bench.verified_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  No GPU-attributed records yet. A row appears here only when a source names the hardware.
                </p>
              </div>
            )}
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              Records from different projects, scenes and machines are not comparable. Direct comparison requires
              the same project, scene, resolution, settings and method — see <a href="/methodology/">the methodology</a>.
            </p>
          </DetailSection>

          <DetailSection id="recent-benchmarks" title="Recent benchmark updates">
            <div style={{ display: "grid", gap: 12 }}>
              {recent.map((bench) => (
                <article key={bench.id} style={cardStyle}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
                    <span style={{ ...numStyle, color: "var(--text-quiet)" }}>{fd(bench.verified_at)}</span>
                    <EvidenceChip level={bench.evidence_level} />
                  </div>
                  <p style={{ margin: "8px 0 4px" }}>
                    <strong>{bench.project?.name ?? bench.project_id}</strong>
                    {bench.gpu ? ` on ${bench.gpu.model}` : ""} — {bench.fps_text ?? "figure not recorded"} ({bench.test_scene}{bench.graphics_settings ? ` · ${bench.graphics_settings}` : ""})
                  </p>
                  <a href={bench.source_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>
                    Source
                  </a>
                </article>
              ))}
            </div>
          </DetailSection>

          <DetailSection id="gpu-notes" title="What this database does not do">
            <div style={{ ...cardStyle, borderLeft: "4px solid var(--warning)" }}>
              <p style={{ margin: 0 }}>
                {projects.length} projects are tracked, but a GPU enters this database only when a published source
                names it. Missing resolution or settings are shown as N/A, never estimated. No simulated charts, no
                projected performance, no rankings across unequal conditions.
              </p>
            </div>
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
