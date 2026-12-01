import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { absoluteSiteUrl } from "@/lib/site-config";
import { dataAsOf, projects } from "@/lib/tracker-data";
import { Breadcrumb, breadcrumbJsonLd } from "./tracker-ui";
import CompareTool from "./CompareTool";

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
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs, absoluteSiteUrl("/").replace(/\/$/, ""))) }}
          />
          <section aria-labelledby="compare-h1">
            <h1 id="compare-h1">{content.h1}</h1>
            <p className="lede">{content.heroText}</p>
          </section>
          <CompareTool projects={projects} />
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
