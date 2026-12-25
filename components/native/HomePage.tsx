import type { NativeRouteProps } from "./registry";
import type { PageSection } from "@/lib/content";
import { uiStringsFor, formatMessage, type UiStrings } from "@/lib/ui-strings";

// Frozen-section anchors whose job now lives in another section.
const ANCHOR_ALIASES: Record<string, string[]> = { answer: ["expectations"], about: ["reading", "sources"] };

// Change-feed event types → their translated labels (lib/ui-strings.ts).

const EVENT_LABELS: Record<string, keyof UiStrings> = {
  taken_down: "evTakenDown",
  stage_changed: "evStageChanged",
  evidence_upgrade: "evEvidenceUpgrade",
  new_benchmark: "evNewBenchmark",
  status_change: "evStatusChange",
};
import { formatDay, localeTag } from "@/lib/format";
import { recentChanges, projectById } from "@/lib/tracker-data";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { Collapse, LedeMore } from "./Collapse";
import { BoardTool, type EvidenceOption } from "./BoardTool";
import { capabilityById } from "@/lib/capabilities";
import { Prose, mdInline } from "./Prose";
import { EvidenceLevelTable, StageLadder } from "./TrackerExhibits";

type PlanEntry = { path?: string; alt?: string };

/** The home page: the dated verdict first, the board as the tool right under
 * it, then what the verdict means (lede, one-line Q/A), then the sections
 * that explain the standings, exactly in the order the approved copy lists
 * them. The explanation sits under the tool so the first screen reads
 * headline → verdict → tool, and the tool's own loop stays on one screen. */
export default function HomePage({ route, content, config, locale }: NativeRouteProps) {
  const pageLocale = locale ?? config.language;
  const t = uiStringsFor(config.language);
  const answer = content.sections.find((section) => section.id === "answer") ?? content.sections[0];
  const board = content.sections.find((section) => section.id === "status-board" && section.table);
  const contract = capabilityById("board-search");
  const evidenceInput = contract?.inputs.find((input) => input.id === "evidence");
  const optionLabels: Record<string, string> = { all: t.optionAllRows, working: t.optionActive, expired: t.optionExpired, unconfirmed: t.optionUnconfirmed };
  const evidenceOptions: EvidenceOption[] = (evidenceInput?.options ?? [{ value: "all", label: t.optionAllRows }]).map((option) => ({ ...option, label: optionLabels[option.value] ?? option.label }));
  const dmcaRow = answer.table?.rows.find((row) => (row.sourceUrl ?? "").includes("dmca"));
  const lastChecked = board?.table?.lastCheckedAt;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} t={t} lastCheckedAt={lastChecked} />
      <main id="main">
        <div className="container page-root">
          <section className="answer" id="answer" aria-labelledby="home-h1">
            <div className="answer-main">
              <h1 id="home-h1">{content.h1}</h1>
              <div className="verdict-row">
                <p className="verdict">
                  <span className="answer-question">{answer.title}</span> {t.verdict}
                </p>
              </div>
              <div className="stamp-meta">
                <span className="stamp stamp-verified">{t.stampVerified}</span>
                {lastChecked ? (
                  <span className="stamp-checked">
                    <time dateTime={lastChecked}>{formatMessage(t.lastUpdated, { date: formatDay(lastChecked, localeTag(route.path)) })}</time>
                  </span>
                ) : null}
                {dmcaRow?.sourceUrl ? (
                  <a href={dmcaRow.sourceUrl} target="_blank" rel="noopener noreferrer">{t.dmcaLinkLabel}</a>
                ) : null}
              </div>
            </div>
          </section>

          {board?.table ? (
            <section className="tool-section" id="status-board" aria-label={t.boardRegion}>
              <div className="section-head">
                <h2>{board.title}</h2>
              </div>
              <BoardTool
                locale={localeTag(route.path)}
                contextText={[
                  // The page's promise about this board — its h1, lede, title
                  // and description — plus the board section's own words. A
                  // query made of those words ("playable", "Port Radar") is
                  // about every row on the board, never "no matches".
                  content.h1,
                  content.heroText,
                  content.title,
                  content.description,
                  board.title,
                  board.body,
                  ...(board.items ?? []).map((item) => `${item.title} ${item.body}`),
                ]
                  .filter((part) => part && part.trim().length > 0)
                  .join(" ")}
                table={board.table}
                t={t}
                capability={{ id: contract?.id ?? "board-search", operation: contract?.operation ?? "dataset-query" }}
                evidenceOptions={evidenceOptions}
              />

          <Collapse className="intro" alwaysOpen summary={t.boardIntroSummary}>
                  <p className="section-intro">{mdInline(board.body)}</p>
                  {board.items?.map((item) => (
                    <div className="mini-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{mdInline(item.body)}</p>
                    </div>
                  ))}
                </Collapse>
              <aside className="cadence-feed" aria-labelledby="cadence-title">
                <h3 id="cadence-title">{t.cadenceTitle}</h3>
                <p className="cadence-note">{t.cadenceIntro}</p>
                <ul className="cadence-list">
                  {recentChanges.slice(0, 4).map((event) => {
                    const project = projectById.get(event.project_id);
                    const label = EVENT_LABELS[event.event_type];
                    return (
                      <li key={event.event_id}>
                        <time dateTime={event.event_date}>{formatDay(event.event_date, localeTag(route.path))}</time>
                        <span className="cadence-project">{project?.name ?? event.project_id}</span>
                        {label ? <span className="cadence-type">{t[label]}</span> : null}
                        <a href={event.source_url} target="_blank" rel="noopener noreferrer">{t.srcOther}</a>
                      </li>
                    );
                  })}
                </ul>
                <a className="quiet-link" href="/changelog/">{t.changelogLink}</a>
              </aside>
            </section>
          ) : null}

          <section className="answer-detail" aria-label={answer.title}>
            <div className="answer-grid">
              <div>
                {answer.fresh ? (
                  <div className="fresh-answer">
                    <p className="fresh-checked">{answer.fresh.checked}</p>
                    <p className="fresh-verdict">{answer.fresh.answer}</p>
                    <p className="fresh-evidence">{mdInline(answer.fresh.evidence)}</p>
                  </div>
                ) : null}
                {content.unofficial ? <p className="unofficial-note">{content.unofficial}</p> : null}
                <p className="lede clampable" id="answer-lede">{mdInline(content.heroText)}</p>
                <LedeMore less={t.less} more={t.more} />
                <div className="answer-body">
                  {answer.body.split(/\n\n+/).map((paragraph, index) => (
                    <p key={index}>{mdInline(paragraph)}</p>
                  ))}
                </div>
                <div className="answer-ctas">
                  {content.ctas.map((cta) =>
                    cta.primary ? (
                      <a key={cta.href} className="btn btn-primary" href={cta.href}>{cta.label}</a>
                    ) : (
                      <a key={cta.href} className="quiet-link" href={cta.href}>{cta.label}</a>
                    ),
                  )}
                  <a className="quiet-link" href="/can-i-run-it/">can i run a gta 6 port</a>
                  <a className="quiet-link" href="/performance/">{t.performanceGuideLink}</a>
                  <a className="quiet-link" href="/gta-6-pc-steam/">is gta 6 on steam yet</a>
                </div>
              </div>
              <div className="answer-aside">
                {answer.table ? <QaTable table={answer.table} /> : null}
                {answer.items?.map((item) => (
                  <div className="mini-card" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{mdInline(item.body)}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {content.sections.map((section, index) => {
            if (section.id === "answer" || section.id === "status-board") return null;
            return <SectionBlock key={section.id} section={section} first={index === 2} t={t} config={config} locale={locale} />;
          })}
          <p>
            <a className="quiet-link" href="/methodology/">{t.methodologyLink}</a>
          </p>

          <figure className="heroimage">
            <img
              src="/images/night-check-hero.png"
              srcSet="/images/derived/night-check-hero.w480.webp 480w, /images/derived/night-check-hero.w960.webp 960w, /images/derived/night-check-hero.w1440.webp 1440w"
              sizes="(max-width: 900px) 100vw, 1136px"
              alt={t.figHeroAlt}
              width={1200}
              height={260}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{t.figHeroCaption}</figcaption>
          </figure>

          {content.faq?.length ? (
            <section className="section faq">
              <div className="section-head">
                <h2>{t.faqHeading}</h2>
              </div>
              <div className="cards two faq-grid">
                {content.faq.map((qa) => (
                  <div className="faq-item card" key={qa.question}>
                    <h3>{qa.question}</h3>
                    <p>{qa.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          <section className="closing-entry" aria-labelledby="closing-title">
            <h2 id="closing-title" className="visually-hidden">{t.closingTitle}</h2>
            <p>{t.closingLine}</p>
            <a className="quiet-link" href="#status-board">{t.searchAction}</a>
          </section>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

function QaTable({ table }: { table: NonNullable<PageSection["table"]> }) {
  const [questionLabel, answerLabel] = table.columns;
  return (
    <table className="qa">
      <caption>{table.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{questionLabel}</th>
          <th scope="col">{answerLabel}</th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row.cells[0]}>
            <td>{row.cells[0]}</td>
            <td>
              <strong>{row.cells[1]}</strong>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A long body as scannable paragraphs: sentences grouped two at a time, so
    every fact stays and each block is short enough to be read. Markdown links
    inside a sentence are untouched. */
function paragraphs(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z\[])/);
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) out.push(sentences.slice(i, i + 2).join(" "));
  return out;
}

function SectionBlock({
  section,
  first,
  t,
  config,
  locale,
}: {
  section: PageSection;
  first: boolean;
  t: UiStrings;
  locale?: NativeRouteProps["locale"];
  config: NativeRouteProps["config"];
}) {
  const plan = ((config as { assetPlan?: PlanEntry[] }).assetPlan ?? []) as PlanEntry[];

  const figure = (image: string, caption: string) => {
    const entry = plan.find((candidate) => candidate.path === `/images/${image}.png`);
    return (
      <figure className="media">
        <img
          src={`/images/${image}.png`}
          srcSet={`/images/derived/${image}.w480.webp 480w, /images/derived/${image}.w960.webp 960w, /images/derived/${image}.w1440.webp 1440w`}
          sizes="(max-width: 900px) 92vw, 560px"
          alt={entry?.alt ?? ""}
          width={940}
          height={650}
          loading="lazy"
          decoding="async"
        />
        <figcaption>{caption}</figcaption>
      </figure>
    );
  };

  switch (section.id) {
    case "timeline":
      return (
        <section id={section.id} className={"section" + (first ? " first" : "")}>
          <div className="section-head">
            <h2>{section.title}</h2>
            <p className="section-intro">{mdInline(section.body)}</p>
          </div>
          <div className="media-grid">
          {figure("timeline-night-city", t.figTimelineCaption)}
          <div className="steps">
            {(section.steps ?? section.items ?? []).map((step, index) => (
              <div className="step" key={step.title}>
                <span className="step-num" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{mdInline(step.body)}</p>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>
      );
    case "technical":
      return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="section-head">
            <h2>{section.title}</h2>
            <p className="section-intro">{mdInline(section.body)}</p>
          </div>
          <div className="media-grid">
            {figure("port-hardware", t.figTechnicalCaption)}
            <div className="cards stack">
              {section.items?.map((item) => (
                <div className="card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{mdInline(item.body)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "reading":
      return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="section-head">
            <h2>{section.title}</h2>
            <p className="section-intro">{mdInline(section.body)}</p>
          </div>
          <div className="cards solo">
            {section.items?.map((item) => (
              <div className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{mdInline(item.body)}</p>
              </div>
            ))}
          </div>
          <EvidenceLevelTable />
        </section>
      );
    case "standings":
      return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="section-head">
            <h2>{section.title}</h2>
            <p className="section-intro">{mdInline(section.body)}</p>
          </div>
          <div className="cards two">
            {section.items?.map((item) => (
              <div className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{mdInline(item.body)}</p>
              </div>
            ))}
          </div>
          <StageLadder locale={locale ?? config.language} />
        </section>
      );
    case "sources": return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="section-head">
            <h2>{section.title}</h2>
            <p className="section-intro">{mdInline(section.body)}</p>
          </div>
          <div className="band">
            <div className="cards three">
              {section.items?.map((item) => (
                <div className="card" key={item.title}>
                  <h3>{item.title}</h3>
                  <Prose text={item.body} />
                </div>
              ))}
            </div>
            {figure("port-sources", t.figSourcesCaption)}
          </div>
          <p>
            <a className="quiet-link" href="/methodology/">{t.methodologyLink}</a>
          </p>
        </section>
      );
    case "expectations":
      return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="section-head">
            <h2>{section.title}</h2>
          </div>
          <div className="proseblock">
            <Prose text={section.body} />
          </div>
          <div className="cards three">
            {section.items?.map((item) => (
              <div className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{mdInline(item.body)}</p>
              </div>
            ))}
          </div>
        </section>
      );
    default:
      return (
        <section id={section.id} className="section">
          {ANCHOR_ALIASES[section.id]?.map((alias) => (
            <span key={alias} id={alias} />
          ))}
          <div className="media-grid">
            <div className="proseblock">
              <h2>{section.title}</h2>
              {paragraphs(section.body).map((part, i) => (
                <p key={i}>{mdInline(part)}</p>
              ))}
            </div>
            <div className="cards stack">
              {section.items?.map((item) => (
                <div className="mini-card" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{mdInline(item.body)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
