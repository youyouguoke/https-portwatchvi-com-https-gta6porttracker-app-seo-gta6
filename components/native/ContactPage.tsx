import type { NativeRouteProps } from "./registry";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContactForm } from "./ContactForm";
import { mdInline } from "./Prose";

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const [first, second, ...rest] = content.sections;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} />
      <main id="main">
        <article className="container">
          <section className="contact-grid">
            <div className="contact-intro">
              <h1>{content.h1}</h1>
              <p className="contact-lede">{content.heroText}</p>
              <div className="contact-cards">
                {[first, second].filter(Boolean).map((section) => (
                  <section className="card" id={section.id} key={section.id}>
                    <h2>{section.title}</h2>
                    <p>{mdInline(section.body)}</p>
                  </section>
                ))}
              </div>
            </div>
            <ContactForm t={t} path={route.path} />
          </section>
          {rest.length > 0 ? (
            <div className="contact-prose">
              {rest.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  <p>{mdInline(section.body)}</p>
                </section>
              ))}
            </div>
          ) : null}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
