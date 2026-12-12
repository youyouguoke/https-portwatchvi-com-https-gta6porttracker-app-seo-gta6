import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay, localeTag } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline, Prose } from "./Prose";

/** /pc-release-date/ — "When Is GTA 6 Coming to PC? The Official Status".
 * The same article family as /is-it-safe/, /can-i-run-it/, /methodology/ and
 * /projects/: one dated article in the site's reading column, the approved
 * copy rendered exactly as written — multi-paragraph section bodies through
 * Prose, the copy's own [links] through mdInline — the four FAQs, and the
 * ways back to the board, the projects list, the method behind them and the
 * safety answer the reader will want next. */
export default function PcReleaseDatePage({ route, content, config }: NativeRouteProps) {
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
              </div>
            </div>
            <div className="legal-body">
              {content.sections.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  <Prose text={section.body} />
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
              <a className="quiet-link" href="/methodology/">
                {t.methodologyLink}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/is-it-safe/">
                {t.safetyGuideLink}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/gta-vi-game-awards/">
                GTA VI at The Game Awards: nominations and winners
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/performance/">
                {t.performanceGuideLink}
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
