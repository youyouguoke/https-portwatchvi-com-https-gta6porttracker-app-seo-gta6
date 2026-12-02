import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose";
import ChangeEventLog from "./ChangeEventLog";
import { changes, projects } from "@/lib/tracker-data";

/** /changelog/ — the approved copy of content/changelog.json, rendered in the
 * same reading column as /methodology/: dated h1, lede, the two calls to
 * action, the log sections and entries, the FAQ, the way back to the board. */
export default function ChangelogPage({ route, content, config, locale }: NativeRouteProps) {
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
            <ChangeEventLog locale={locale}
              events={[...changes].sort((a, b) => b.event_date.localeCompare(a.event_date))}
              projects={projects.map((p) => ({ id: p.id, slug: p.slug, name: p.name }))}
            />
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
                  {content.faq.map((qa) => (
                    <div className="faq-item" key={qa.question}>
                      <h3>{qa.question}</h3>
                      <p>{mdInline(qa.answer)}</p>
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
              <a className="quiet-link" href="/projects/">
                {t.projectsDirectory}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/is-it-safe/">
                {t.safetyGuideLink}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/about/">
                {t.aboutLink}
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
