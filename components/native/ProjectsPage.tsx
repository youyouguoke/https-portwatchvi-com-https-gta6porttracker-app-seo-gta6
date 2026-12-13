import type { NativeRouteProps } from "./registry.tsx";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay, localeTag } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose.tsx";
import { BoardRowsTable, UsabilityLists, RecentChangesList } from "./TrackerExhibits.tsx";
import { projects, gpus } from "@/lib/tracker-data";
import { splitLocalePath } from "@/lib/site-config";

/** /projects/ — "GTA 6 PC Port Projects: The Full Tracked List". The same
 * article family as /methodology/: one dated article in the site's reading
 * column, the approved copy rendered exactly as written through mdInline
 * (the copy carries [links](/paths/)), and the ways back to the board and to
 * the method behind it. */
export default function ProjectsPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const [primaryCta, secondaryCta] = content.ctas;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} />
      <main id="main">
        <div className="container">
          <article className="legal" aria-labelledby="legal-h1">
            <div className="legal-head">
              <h1 id="legal-h1">{content.h1}</h1>
              {route.lastModified ? (
                <p className="legal-updated">
                  <time dateTime={route.lastModified}>
                    {formatMessage(t.lastUpdated, { date: formatDay(route.lastModified, localeTag(route.path)) })}
                  </time>
                </p>
              ) : null}
              <p className="legal-lede">{mdInline(content.heroText)}</p>
              <div className="answer-ctas">
                {primaryCta ? (
                  <a className="btn-primary" href={primaryCta.href}>
                    {primaryCta.label}
                  </a>
                ) : null}
                {secondaryCta ? (
                  <a className="quiet-link" href={secondaryCta.href}>
                    {secondaryCta.label}
                  </a>
                ) : null}
                <a className="quiet-link" href="/can-i-run-it/">can i run a gta 6 port</a>
              </div>
            </div>
            <div className="legal-body">
              {content.sections.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  <p>{mdInline(section.body)}</p>
                  {section.id === "board-overview" ? <BoardRowsTable /> : null}
                  {section.id === "by-usability" ? <UsabilityLists /> : null}
                  {section.id === "recent-changes" ? <RecentChangesList /> : null}
                  {section.items?.map((item) => (
                    <div key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{mdInline(item.body)}</p>
                    </div>
                  ))}
                </section>
              ))}
              {content.faq?.length ? (
                <section id="faq">
                  <h2>{t.faqHeading}</h2>
                  {content.faq.map((item) => (
                    <div className="faq-item" key={item.question}>
                      <h3>{item.question}</h3>
                      <p>{mdInline(item.answer)}</p>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
            {/* Directory only on the en-authored page: under /zh/… the same
             * component renders with English labels, and the detail pages it
             * links exist in English only. */}
            {splitLocalePath(route.path).locale ? null : (
            <section id="project-pages" aria-labelledby="project-pages-h2" className="directory-block">
              <h2 id="project-pages-h2">Project and hardware pages</h2>
              <p>
                Each tracked project and each tested GPU has its own page on this site with its
                evidence, benchmarks and history. Open one directly, or compare the projects side
                by side.
              </p>
              <ul className="page-directory">
                {projects.map((project) => (
                  <li key={project.slug}>
                    <a href={`/projects/${project.slug}/`}>{project.name}</a>
                  </li>
                ))}
              </ul>
              <ul className="page-directory">
                <li>
                  <a href="/compare/">Compare projects side by side</a>
                </li>
                {gpus.map((gpu) => (
                  <li key={gpu.slug}>
                    <a href={`/gpu-database/${gpu.slug}/`}>
                      {gpu.manufacturer} {gpu.model} benchmarks
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            )}
            <p className="legal-back">
              <a className="quiet-link" href="/">
                {t.backToBoard}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/methodology/">
                {t.methodologyLink}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/is-it-safe/">
                {t.safetyGuideLink}
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
