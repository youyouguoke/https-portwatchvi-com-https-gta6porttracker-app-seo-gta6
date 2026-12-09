import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay, localeTag } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose";

/** /gta-6-patch-notes/ — "GTA VI patch notes": the owner's official patch
 * timeline page. The approved copy of content/gta-6-patch-notes.json,
 * rendered in the same reading column as /changelog/: dated h1, lede, the
 * two calls to action, the timeline sections and entries, the FAQ, then the
 * ways back to the board and the neighbouring guides. */
export default function PatchNotesPage({ route, content, config }: NativeRouteProps) {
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
              <a className="quiet-link" href="/changelog/">
                Read the site&rsquo;s own changelog
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/pc-release-date/">
                Track the official PC record
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/is-it-safe/">
                Read the safety guide
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
