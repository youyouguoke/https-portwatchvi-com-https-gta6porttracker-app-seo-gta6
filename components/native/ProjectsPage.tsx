import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose";
import ProjectDirectory from "./ProjectDirectory";
import { dataAsOf, projects } from "@/lib/tracker-data";
import projectsFile from "../../data/projects.json";

/** /projects/ — "GTA 6 PC Port Projects: The Full Tracked List". The same
 * article family as /methodology/: one dated article in the site's reading
 * column, the approved copy rendered exactly as written through mdInline
 * (the copy carries [links](/paths/)), and the ways back to the board and to
 * the method behind it. */
export default function ProjectsPage({ route, content, config, locale }: NativeRouteProps) {
  const t = uiStringsFor(locale?.code ?? config.language);
  const fd = (value?: string) => formatDay(value, locale?.code ?? config.language);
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
                    {formatMessage(t.lastUpdated, { date: fd(route.lastModified) })}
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
              </div>
            </div>
            <ProjectDirectory projects={projects} stageOrder={projectsFile.stageLadder} dataAsOf={dataAsOf} locale={locale} />
            <div className="legal-body">
              {content.sections.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  <p>{mdInline(section.body)}</p>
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
