import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage } from "@/lib/ui-strings";
import { formatDay, localeTag } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose";

export default function PrivacyPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const schemaDate = (content.schema as { dateModified?: string } | undefined)?.dateModified;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} />
      <main id="main">
        <div className="container">
          <article className="legal" aria-labelledby="legal-h1">
            <div className="legal-head">
              <h1 id="legal-h1">{content.h1}</h1>
              {schemaDate ? (
                <p className="legal-updated">
                  <time dateTime={schemaDate}>{formatMessage(t.lastUpdated, { date: formatDay(schemaDate, localeTag(route.path)) })}</time>
                </p>
              ) : null}
              <p className="legal-lede">{content.heroText}</p>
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
                  {section.steps?.map((step) => (
                    <div key={step.title}>
                      <h3>{step.title}</h3>
                      <p>{mdInline(step.body)}</p>
                    </div>
                  ))}
                </section>
              ))}
            </div>
            <p className="legal-back">
              <a className="quiet-link" href="/terms/">
                Terms of use
              </a>
            </p>
            <p className="legal-back">
              <a className="quiet-link" href="/">
                {t.backToBoard}
              </a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
