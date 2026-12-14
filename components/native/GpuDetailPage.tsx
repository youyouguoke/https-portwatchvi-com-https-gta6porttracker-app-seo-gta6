import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { Faq } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { benchmarksWithContext, gpus, projects, type Benchmark } from "@/lib/tracker-data";
import { Breadcrumb, cardStyle, DetailSection, EvidenceChip, numStyle } from "./tracker-ui";

type Bench = Benchmark;

const th: React.CSSProperties = { padding: "12px 16px" };
const td: React.CSSProperties = { padding: "12px 16px", borderTop: "1px solid var(--line)" };
const thRow: React.CSSProperties = { textAlign: "left", color: "var(--text-quiet)", fontSize: 14 };

/** The newest record per project (same project, same scene, same resolution wins). */
function latestPerProject(records: Bench[]): Bench[] {
  const byProject = new Map<string, Bench>();
  for (const bench of records) {
    const key = bench.project_id ?? "none";
    const current = byProject.get(key);
    if (!current || (bench.verified_at ?? "") > (current.verified_at ?? "")) byProject.set(key, bench);
  }
  return [...byProject.values()];
}

function sameConditions(a: Bench, b: Bench) {
  return a.project_id === b.project_id && a.test_scene === b.test_scene && (a.resolution ?? "") === (b.resolution ?? "");
}

/** GPU detail (PRD §6.3): one page per GPU model, ordered for the visitor's question: the current
 * frame rate in each port project, the dated measurements, what the settings cost, the
 * same-scene comparison with another card, the FAQ, how it is measured, then the checker.
 * Comparison is allowed only under identical conditions; nothing here is estimated. */
export default function GpuDetailPage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const lang = locale?.code ?? config.language;
  const fd = (value?: string) => formatDay(value, lang);
  const slug = route.path.split("/").filter(Boolean).at(-1) ?? "";
  const gpu = gpus.find((entry) => entry.slug === slug);
  if (!gpu) return null;

  const records = benchmarksWithContext.filter((bench) => bench.gpu_id === gpu.id);
  const newest = records[0];
  const byProject = latestPerProject(records);
  const testedProjects = [...new Map(records.filter((b) => b.project).map((b) => [b.project!.id, b.project!])).values()];
  const projById = new Map(testedProjects.map((pr) => [pr.id, pr]));
  const projOf = (bench: Benchmark) => projById.get(bench.project_id);
  const short = gpu.model.replace(/^GeForce\s+/, "");
  const testedIds = new Set(records.map((bench) => bench.project_id));
  const untestedProjects = projects.filter((project) => !testedIds.has(project.id));
  // Records on other cards inside a project this card also appears in: the
  // nearest thing to a cross-card comparison when no scene matches.
  const sameProjectOthers = benchmarksWithContext.filter(
    (bench) => bench.gpu_id !== gpu.id && testedIds.has(bench.project_id ?? ""),
  );
  const otherGpus = gpus.filter((entry) => entry.id !== gpu.id);
  const crumbs = [
    { label: "Tracker", href: "/" },
    { label: "GPU database", href: "/gpu-database/" },
    { label: gpu.model },
  ];

  // Day-by-day: records grouped by the date the figure was verified.
  const dated = [...records].sort((a, b) => (b.verified_at ?? "").localeCompare(a.verified_at ?? ""));
  const days = [...new Set(dated.map((bench) => bench.verified_at).filter(Boolean))];

  // Settings that cost frame rate: two records of this card that differ only in graphics settings.
  const settingPairs: { base: Bench; changed: Bench }[] = [];
  for (const a of records) {
    for (const b of records) {
      if (a.id < b.id && sameConditions(a, b) && (a.graphics_settings ?? "") !== (b.graphics_settings ?? "")) {
        settingPairs.push({ base: a, changed: b });
      }
    }
  }

  // Same project, same scene, same resolution, another card.
  const comparisons = benchmarksWithContext.filter(
    (bench) => bench.gpu_id !== gpu.id && records.some((own) => sameConditions(own, bench)),
  );

  const latestText = byProject.length
    ? byProject
        .map((bench) => `${projOf(bench)?.name ?? "Unattributed project"}: ${bench.fps_text ?? "no figure"}`)
        .join(", ")
    : `no port project has published a ${short} figure`;

  const faqItems = [
    {
      key: "run",
      question: `Can a ${short} run a GTA 6 port?`,
      answer:
        records.length > 0 ? (
          <>
            The only published {short} record is from {records[0].project?.name ?? "an unattributed project"}:{" "}
            {records[0].test_scene.toLowerCase()} at <strong>{records[0].fps_text ?? "no figure"}</strong> (evidence{" "}
            {records[0].evidence_level}, verified {fd(records[0].verified_at)}). That is the project running, not a
            playable frame rate; no other port project has published a {short} figure, so this page does not claim more.
          </>
        ) : (
          <>No tracked project has published a {short} figure, so this site has no measured answer.</>
        ),
    },
    {
      key: "fps",
      question: `What fps does an ${short} get in a GTA 6 port?`,
      answer: (
        <>
          {latestText}. Each figure belongs to one project, one scene and one build; read it with its settings in the
          records table, never as a cross-project average.
        </>
      ),
    },
    {
      key: "days",
      question: `Is there a day-by-day ${short} record?`,
      answer: (
        <>
          {days.length === 0
            ? `No dated ${short} measurement is on record yet.`
            : `${dated.length} dated ${short} measurement${dated.length === 1 ? "" : "s"} on ${days.length} day${days.length === 1 ? "" : "s"} (${days.map(fd).join(", ")}): ${days.length === 1 ? "a series starts only when a second day publishes a figure" : "listed in the day-by-day table above"}.`}
        </>
      ),
    },
    {
      key: "compare",
      question: `How does the ${short} compare with the previous-generation GPU?`,
      answer:
        comparisons.length > 0 ? (
          <>
            {comparisons.length} record{comparisons.length === 1 ? "" : "s"} on another card share a project, scene and
            resolution with a {short} record; see the comparison above.
          </>
        ) : (
          <>
            There is no same-project, same-scene comparison between the {short} and another card yet. The other cards'
            records come from different projects or scenes, so a difference between them would measure the port, not the
            card.
          </>
        ),
    },
  ];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={newest?.verified_at} />
      <main id="main">
        <div className="container page-root">
          <Breadcrumb items={crumbs} />

          <section aria-labelledby="gpu-h1">
            <h1 id="gpu-h1">{gpu.model}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </section>

          <DetailSection id="gpu-port-frame-rates" title={`${short} in each port project: measured frame rates (with verification date)`}>
            <p>
              {`This page tracks ${short} GTA 6 performance: every published record that names the ${short} in a GTA 6 port project, with the date each figure was last verified. A ${short} GTA 6 port figure is only listed when a source published it — none is estimated here. `}
              Read a <strong>{`GTA 6 port ${short} fps`}</strong> number with its project and scene: the same card runs at very
              different speeds in different port projects. For the plain-language answer, see{" "}
              <strong>{`the ${short} GTA 6 port frame rate`}</strong> card below, then its settings.
            </p>
            {byProject.length > 0 ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
                {byProject.map((bench) => (
                  <div key={bench.id} style={cardStyle} data-gpu-current-fps={projOf(bench)?.slug ?? "none"}>
                    <div style={{ fontSize: 13, color: "var(--text-quiet)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {projOf(bench) ? projOf(bench)!.name : "Unattributed project"}
                    </div>
                    <div style={{ ...numStyle, fontSize: 28, fontWeight: 700, margin: "6px 0" }}>{bench.fps_text ?? "N/A"}</div>
                    <div style={{ fontSize: 14 }}>
                      {bench.test_scene}
                      {bench.graphics_settings ? ` · ${bench.graphics_settings}` : ""}
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-quiet)", marginTop: 8 }}>
                      <EvidenceChip level={bench.evidence_level} /> · Verified <time dateTime={bench.verified_at}>{fd(bench.verified_at)}</time>{" "}
                      ·{" "}
                      <a href={bench.source_url} target="_blank" rel="noopener noreferrer">
                        Source
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  There is no measured GTA 6 port frame rate for the {short} yet. Nothing on this page is an estimate.
                </p>
              </div>
            )}
            {records.length > 1 &&
            records.every((r) => r.evidence_level === records[0].evidence_level && r.verified_at === records[0].verified_at) ? (
              <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
                All records: <EvidenceChip level={records[0].evidence_level} /> · Verified{" "}
                <time dateTime={records[0].verified_at}>{fd(records[0].verified_at)}</time>
              </p>
            ) : null}
            <p style={{ color: "var(--text-quiet)", fontSize: 14 }}>
              A single {short} figure cannot be generalised: each one belongs to one project, in one scene, on one build.
            </p>
          </DetailSection>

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
              <div className="ss-scroll" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 680 }}>
                  <thead>
                    <tr style={thRow}>
                      <th style={th}>Project</th>
                      <th style={th}>Scene</th>
                      <th style={th}>Settings</th>
                      <th style={th}>Resolution</th>
                      <th style={th}>FPS</th>
                      <th style={th}>Evidence</th>
                      <th style={th}>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((bench) => (
                      <tr key={bench.id} style={td}>
                        <td style={{ ...td, fontWeight: 600, borderTop: "none" }}>
                          {projOf(bench) ? <a href={`/projects/${projOf(bench)!.slug}/`}>{projOf(bench)!.name}</a> : "N/A"}
                        </td>
                        <td style={td}>{bench.test_scene}</td>
                        <td style={td}>{bench.graphics_settings ?? "N/A"}</td>
                        <td style={{ ...td, ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                        <td style={{ ...td, ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                        <td style={td}>
                          <EvidenceChip level={bench.evidence_level} />
                        </td>
                        <td style={td}>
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

          <DetailSection id="gpu-day-by-day" title={`${short} day by day: resolution, settings and frame rate`}>
            <p>
              Every dated {short} measurement, newest first. The date is the day this site verified the figure against
              its source; a day with no row had no published {short} measurement to record.
            </p>
            {dated.length > 0 ? (
              <>
                <p style={{ color: "var(--text-quiet)", fontSize: 14 }} data-gpu-days={days.length}>
                  {dated.length} measurement{dated.length === 1 ? "" : "s"} on {days.length} day{days.length === 1 ? "" : "s"}
                  {days.length === 1 ? " — a single day, so there is no trend to read yet." : ""}
                </p>
                <div className="ss-scroll" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 640 }}>
                    <thead>
                      <tr style={thRow}>
                        <th style={th}>Date</th>
                        <th style={th}>Project</th>
                        <th style={th}>Scene</th>
                        <th style={th}>Resolution</th>
                        <th style={th}>Settings</th>
                        <th style={th}>Frame rate</th>
                        <th style={th}>Evidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dated.map((bench) => (
                        <tr key={bench.id} style={td}>
                          <td style={{ ...td, whiteSpace: "nowrap" }}>
                            <time dateTime={bench.verified_at}>{fd(bench.verified_at)}</time>
                          </td>
                          <td style={{ ...td, fontWeight: 600 }}>
                            {projOf(bench) ? <a href={`/projects/${projOf(bench)!.slug}/`}>{projOf(bench)!.name}</a> : "N/A"}
                          </td>
                          <td style={td}>{bench.test_scene}</td>
                          <td style={{ ...td, ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                          <td style={td}>{bench.graphics_settings ?? "N/A"}</td>
                          <td style={{ ...td, ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                          <td style={td}>
                            <EvidenceChip level={bench.evidence_level} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div style={cardStyle}>
                <p style={{ margin: 0, color: "var(--text-quiet)" }}>
                  No dated {short} measurement is on record yet. This site does not estimate a frame rate; the table fills
                  in as sources publish figures.
                </p>
              </div>
            )}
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
                  <tr style={thRow}>
                    <th style={th}>Project</th>
                    <th style={th}>Scene</th>
                    <th style={th}>Graphics settings</th>
                    <th style={th}>Resolution</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length > 0 ? (
                    records.map((bench) => (
                      <tr key={bench.id}>
                        <td style={{ ...td, fontWeight: 600 }}>
                          {projOf(bench) ? <a href={`/projects/${projOf(bench)!.slug}/`}>{projOf(bench)!.name}</a> : "N/A"}
                        </td>
                        <td style={td}>{bench.test_scene}</td>
                        <td style={td}>{bench.graphics_settings ?? "N/A"}</td>
                        <td style={{ ...td, ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td style={td} colSpan={4}>
                        N/A — no record for this card yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </DetailSection>

          <DetailSection id="gpu-settings-cost" title="The settings that cost the most frame rate on this card">
            <p>
              A setting's cost is known only when two {short} records share a project, a scene and a resolution and differ
              in that one setting. This site lists a cost only from such a pair; it never converts another card's result.
            </p>
            {settingPairs.length > 0 ? (
              <div className="ss-scroll" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
                  <thead>
                    <tr style={thRow}>
                      <th style={th}>Project · scene</th>
                      <th style={th}>Resolution</th>
                      <th style={th}>Settings</th>
                      <th style={th}>Frame rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settingPairs.flatMap((pair, i) => [pair.base, pair.changed].map((bench) => (
                      <tr key={`${i}-${bench.id}`} style={td}>
                        <td style={{ ...td, fontWeight: 600 }}>{projOf(bench)?.name ?? "N/A"} · {bench.test_scene}</td>
                        <td style={{ ...td, ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                        <td style={td}>{bench.graphics_settings ?? "N/A"}</td>
                        <td style={{ ...td, ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={cardStyle} data-gpu-settings-cost="none">
                <p style={{ margin: 0 }}>
                  No measured setting cost for the {short} exists yet: no published record tests this card in one scene at
                  two setting levels. The general setting-by-setting guidance, which is not a {short} measurement, is on{" "}
                  <a href="/performance/">the GTA 6 port performance guide</a>.
                </p>
              </div>
            )}
          </DetailSection>

          <DetailSection id="gpu-compare-prev-gen" title={`${short} vs the previous-generation GPU: same project, same scene`}>
            <p>
              A fair comparison holds the project, the scene and the resolution fixed and changes only the card. Where
              that exists, both rows appear below; where it does not, this page says so instead of comparing across scenes.
            </p>
            {comparisons.length > 0 ? (
              <div className="ss-scroll" style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
                  <thead>
                    <tr style={thRow}>
                      <th style={th}>GPU</th>
                      <th style={th}>Project · scene</th>
                      <th style={th}>Resolution</th>
                      <th style={th}>Settings</th>
                      <th style={th}>Frame rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisons.flatMap((other) => {
                      const own = records.find((r) => sameConditions(r, other))!;
                      const gpuOf = (id: string | null) => gpus.find((g) => g.id === id)?.model ?? "N/A";
                      return [own, other].map((bench) => (
                        <tr key={`${other.id}-${bench.id}`} style={td}>
                          <td style={{ ...td, fontWeight: 600 }}>
                            {bench.gpu_id === gpu.id ? (
                              gpuOf(bench.gpu_id)
                            ) : (
                              <a href={`/gpu-database/${gpus.find((g) => g.id === bench.gpu_id)?.slug ?? ""}/`}>{gpuOf(bench.gpu_id)}</a>
                            )}
                          </td>
                          <td style={td}>{projOf(bench)?.name ?? "N/A"} · {bench.test_scene}</td>
                          <td style={{ ...td, ...numStyle }}>{bench.resolution ?? "N/A"}</td>
                          <td style={td}>{bench.graphics_settings ?? "N/A"}</td>
                          <td style={{ ...td, ...numStyle }}>{bench.fps_text ?? "N/A"}</td>
                        </tr>
                      ));
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={cardStyle} data-gpu-compare="none">
                <p style={{ margin: 0 }}>
                  {sameProjectOthers.length > 0 ? (
                    <>
                      The nearest cross-card evidence sits in the same project but in other scenes:{" "}
                      {sameProjectOthers.map((bench, i) => (
                        <span key={bench.id}>
                          {i > 0 && (i === sameProjectOthers.length - 1 ? " and " : ", ")}
                          {gpus.find((g) => g.id === bench.gpu_id)?.model ?? "another card"} in {bench.test_scene.toLowerCase()} at{" "}
                          <strong>{bench.fps_text ?? "no figure"}</strong>
                        </span>
                      ))}
                      . A card-to-card difference needs the same scene and resolution, so those figures are not placed
                      beside the {short}'s here.
                    </>
                  ) : (
                    <>
                      The {otherGpus.map((g) => g.model).join(" and ")} records come from other projects or scenes, so
                      their figures are not placed beside the {short}'s here.
                    </>
                  )}
                </p>
              </div>
            )}
          </DetailSection>

          <DetailSection id="gpu-no-data" title="Which projects have no data for this card yet">
            <p>
              {testedIds.size} of {projects.length} tracked projects have a {short} record. A figure reaches this page
              only when a published test names its scene, resolution and frame rate together, and the{" "}
              <a href="/methodology/">methodology</a> page explains how such a record is verified and dated. A missing
              figure therefore says nothing about how the project runs on this card; it only says nobody has published
              a test.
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

          <DetailSection id="gpu-compare-note" title="Why there is no ranking here">
            <div style={{ ...cardStyle, borderLeft: "4px solid var(--warning)" }}>
              <p style={{ margin: 0 }}>
                These records come from different projects and scenes. A direct GPU comparison is published only
                when two records share the same project, scene, resolution, graphics settings and test method —
                none do yet, so this page shows records, not a ranking.
              </p>
            </div>
          </DetailSection>

          <DetailSection id="gpu-faq" title={`FAQ: can a ${short} run a GTA 6 port?`}>
            <Faq items={faqItems} />
          </DetailSection>

          <DetailSection id="gpu-evidence" title="How the data is measured (evidence levels)">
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
