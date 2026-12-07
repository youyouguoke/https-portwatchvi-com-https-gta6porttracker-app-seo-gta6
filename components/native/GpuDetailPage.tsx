import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { benchmarksWithContext, gpus } from "@/lib/tracker-data";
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
