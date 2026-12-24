import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { dataAsOf, projects, EVIDENCE_LABELS, benchmarksWithContext, gpuById } from "@/lib/tracker-data";
import { Breadcrumb } from "./tracker-ui.tsx";
import CompareTool from "./CompareTool.tsx";
import { CompareBoard, CompareStatus } from "./CompareBoard.tsx";
import { Section } from "@/components/Layout";

/** /compare/ — side-by-side project comparison over the canonical data
 * snapshot. Field-level only; FPS columns carry the non-comparability rule. */
export default function ComparePage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const crumbs = [
    { label: "Tracker", href: "/" },
    { label: "Projects", href: "/projects/" },
    { label: "Compare" },
  ];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={dataAsOf} />
      <main id="main">
        <div className="container page-root">
          <Breadcrumb items={crumbs} />
          <section aria-labelledby="compare-h1">
            <h1 id="compare-h1">{content.h1}</h1>
            <p className="lede">{renderCopy(content.heroText)}</p>
          </section>
          <CompareTool projects={projects} />
          {content.sections.map((section) =>
            SECTION_ASIDES[section.id] ? (
              <Section key={section.id} id={section.id} title={section.title} aside={SECTION_ASIDES[section.id]}>
                {section.body.split(/\n\n+/).map((para, i) => (
                  <p key={i}>{renderCopy(para)}</p>
                ))}
                {section.items?.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{renderCopy(item.body)}</p>
                  </div>
                ))}
              </Section>
            ) : (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`} className="section">
                <h2 id={`${section.id}-h`}>{section.title}</h2>
                {section.body.split(/\n\n+/).map((para, i) => (
                  <p key={i}>{renderCopy(para)}</p>
                ))}
                {section.items?.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{renderCopy(item.body)}</p>
                  </div>
                ))}
                {section.id === "faq" ? (
                  <nav aria-label="Where to go next">
                    <ul className="ss-points">
                      <li><div><a href="/methodology/">How the board is checked</a></div></li>
                      <li><div><a href="/changelog/">What changed, dated</a></div></li>
                      <li><div><a href="/pc-release-date/">Rockstar&apos;s official word</a></div></li>
                      <li><div><a href="/gpu-database/">GPU test pages</a></div></li>
                    </ul>
                  </nav>
                ) : null}
                {section.id === "side-by-side" ? <CompareBoard /> : null}
                {section.id === "repository-status" ? <CompareStatus /> : null}
              </section>
            ),
          )}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}


const evidenceLevels = (Object.keys(EVIDENCE_LABELS) as Array<keyof typeof EVIDENCE_LABELS>).map((level) => ({ level, label: EVIDENCE_LABELS[level] }));

const EVIDENCE_LEVEL_NOTES: Record<string, string> = {
  E1: "The author's own build, repository or statement, checked directly.",
  E2: "A frame rate or result measured by someone other than the author.",
  E3: "A claim the author published that no independent test has reproduced.",
  E4: "A screenshot, video or post by a third party without a reproducible setup.",
  E5: "A claim with no linkable source yet.",
};

const sampleBench = benchmarksWithContext.find((bench) => bench.gpu_id) ?? null;
const sampleBenchGpu = sampleBench?.gpu_id ? gpuById.get(sampleBench.gpu_id) : undefined;

/** A small companion piece for each prose-only section, so no 1440px reading column leaves an empty half. */
const SECTION_ASIDES: Record<string, React.ReactNode> = {
  "how-to-read": (
    <ol className="ss-points">
      <li><div><span className="ss-point-title">Confirmed stage</span><p>How far the project runs, from research to playable.</p></div></li>
      <li><div><span className="ss-point-title">Evidence level</span><p>E1–E5: who saw the result and how firm the record is.</p></div></li>
      <li><div><span className="ss-point-title">Reported FPS</span><p>Only when a scene and settings are named — see <a href="/methodology/">the methodology</a>.</p></div></li>
    </ol>
  ),
  evidence: (
    <dl className="ss-points">
      {evidenceLevels.map(({ level, label }) => (
        <li key={level}><div><span className="ss-point-title">{level} · {label}</span><p>{EVIDENCE_LEVEL_NOTES[level]}</p></div></li>
      ))}
    </dl>
  ),
  "frame-rate": sampleBench ? (
    <figure>
      <figcaption>One real row from the board</figcaption>
      <table className="ss-table">
        <tbody>
          <tr><th scope="row">GPU</th><td>{sampleBenchGpu ? `${sampleBenchGpu.manufacturer} ${sampleBenchGpu.model}` : sampleBench.gpu_id}</td></tr>
          <tr><th scope="row">Scene</th><td>{sampleBench.test_scene}</td></tr>
          <tr><th scope="row">Settings</th><td>{sampleBench.graphics_settings}</td></tr>
          <tr><th scope="row">FPS</th><td>{sampleBench.fps_text}</td></tr>
          <tr><th scope="row">Evidence</th><td>{sampleBench.evidence_level} · {EVIDENCE_LABELS[sampleBench.evidence_level]}</td></tr>
        </tbody>
      </table>
    </figure>
  ) : undefined,
  "vs-other-boards": (
    <table className="ss-table">
      <thead>
        <tr><th scope="col">Other lists</th><th scope="col">This board</th></tr>
      </thead>
      <tbody>
        <tr><td>Evidence level</td><td>Every row carries E1–E5</td></tr>
        <tr><td>Check date</td><td>Dated check, stated per row</td></tr>
        <tr><td>Source link</td><td>Opens the original the row cites</td></tr>
        <tr><td>Downloads claimed</td><td>Shown next to a dated source</td></tr>
      </tbody>
    </table>
  ),
  "verify-yourself": (
    <ol className="ss-points">
      <li><div><span className="ss-point-title">Open the project page</span><p>Each board row links to its own page here.</p></div></li>
      <li><div><span className="ss-point-title">Follow the source link</span><p>It points at the original the row itself cites.</p></div></li>
      <li><div><span className="ss-point-title">Compare against the check date</span><p>Anything newer than our latest check is not yet on this page.</p></div></li>
    </ol>
  ),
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
