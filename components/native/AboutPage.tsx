import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline, Prose } from "./Prose";

/** /about/ — the approved copy of content/about.json, rendered in the same
 * reading column as /methodology/ and /changelog/: dated h1, lede, the two
 * calls to action, the sections (multi-paragraph bodies via Prose) and the
 * way back to the board, the method and the contact page. */
export default function AboutPage({ route, content, config, locale }: NativeRouteProps) {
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
            <div className="legal-body">
              {content.sections.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  <Prose text={section.body} />
                </section>
              ))}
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
              <a className="quiet-link" href="/changelog/">
                {t.changelogLink}
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/contact/">
                {t.contactPageLink}
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
