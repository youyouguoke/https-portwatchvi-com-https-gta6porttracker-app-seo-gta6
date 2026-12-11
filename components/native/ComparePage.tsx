import type { NativeRouteProps } from "./registry.tsx";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { dataAsOf, projects } from "@/lib/tracker-data";
import { Breadcrumb } from "./tracker-ui.tsx";
import CompareTool from "./CompareTool.tsx";
import { CompareBoard, CompareStatus } from "./CompareBoard.tsx";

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
          {content.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`}>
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
              {section.id === "side-by-side" ? <CompareBoard /> : null}
              {section.id === "repository-status" ? <CompareStatus /> : null}
            </section>
          ))}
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
