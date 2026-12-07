import type { NativeRouteProps } from "./registry";
import { uiStringsFor, formatMessage, type UiStrings } from "@/lib/ui-strings";
import { formatDay, localeTag } from "@/lib/format";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdInline } from "./Prose";
import board from "@/content/home.json";

type BoardRow = {
  cells: string[];
  recordKey?: string;
  evidenceLevel?: "official" | "repo" | "author" | "rumor";
  observedAt?: string;
  sourceUrl?: string;
};

/** The board's published rows, from the same frozen content the home page
 * renders. The Take-Two DMCA row is a takedown record, not a GPU test
 * record, so it has no row in this database. */
const boardRows: BoardRow[] = (
  (board.sections as { id: string; table?: { rows: BoardRow[] } }[]).find(
    (s) => s.id === "status-board" && s.table,
  )?.table?.rows ?? []
).filter((row) => !(row.sourceUrl ?? "").includes("/dmca/"));

/** Which graphics card each record names. The card comes from the row's own
 * report cell on the board, or from the project's published notes when the
 * board cell doesn't name one (ZETTROX's RTX 3050 is in its public notes);
 * where no public report names a card, the group says so — an unknown is
 * recorded as an unknown. */
const GPU_BY_RECORD: Record<string, { card: string; tier: string }> = {
  avatarmanz: { card: "Radeon RX 7900 XTX", tier: "High-end" },
  "belobug-amd": { card: "Radeon RX 7900 XTX", tier: "High-end" },
  xcl: { card: "GeForce RTX 5090", tier: "High-end" },
  "victory-fork": { card: "GeForce RTX 4070", tier: "Mainstream" },
  zettrox: { card: "GeForce RTX 3050", tier: "Entry-level" },
  "belobug-build": { card: "AMD build, model not stated", tier: "Not stated" },
  cgbj: { card: "Not stated by a public report", tier: "Not stated" },
};

const NOT_STATED_GROUP = "Not stated by a public report";

/** Card groups, strongest hardware first, the not-stated records last. */
const cardGroups = (() => {
  const order = [
    { card: "Radeon RX 7900 XTX", tier: "High-end" },
    { card: "GeForce RTX 5090", tier: "High-end" },
    { card: "GeForce RTX 4070", tier: "Mainstream" },
    { card: "GeForce RTX 3050", tier: "Entry-level" },
  ];
  const groups = order
    .map((g) => ({ ...g, rows: boardRows.filter((r) => GPU_BY_RECORD[r.recordKey ?? ""]?.card === g.card) }))
    .filter((g) => g.rows.length > 0);
  const unstated = boardRows.filter((r) => (GPU_BY_RECORD[r.recordKey ?? ""]?.card ?? NOT_STATED_GROUP) === NOT_STATED_GROUP);
  if (unstated.length > 0) groups.push({ card: NOT_STATED_GROUP, tier: "Not stated", rows: unstated });
  return groups;
})();

/** One verdict per tier, stated only as far as the records support it. */
const TIER_VERDICTS = [
  {
    tier: "Entry-level",
    cards: "GeForce RTX 3050",
    verdict: "Not proven. The only entry-level record is unconfirmed — its repository was removed and the claim survives in third-party archives only.",
  },
  {
    tier: "Mainstream",
    cards: "GeForce RTX 4070",
    verdict: "Yes. A repository-verified record runs past the first boat mission at 7.5–8.5 fps (with ray tracing on).",
  },
  {
    tier: "High-end",
    cards: "Radeon RX 7900 XTX, GeForce RTX 5090",
    verdict: "Yes. RX 7900 XTX records show 6–25 fps depending on settings; the RTX 5090 record shows about 5 fps in the world.",
  },
];

const LEVEL_LABEL: Record<string, keyof UiStrings> = {
  official: "levelOfficial",
  repo: "levelRepo",
  author: "levelAuthor",
  rumor: "levelRumor",
};

const LEVEL_HINT: Record<string, keyof UiStrings> = {
  official: "levelOfficialHint",
  repo: "levelRepoHint",
  author: "levelAuthorHint",
  rumor: "levelRumorHint",
};

function sourceLabelKey(url: string): keyof UiStrings {
  const lower = url.toLowerCase();
  if (lower.includes("simplysafe.cc") || lower.includes("web.archive.org")) return "srcArchive";
  if (lower.includes("github.com")) return "srcRepo";
  if (lower.includes("gta6port.app") || lower.includes("portwatch-vi.xyz")) return "srcSession";
  return "srcOther";
}

function stateStampClass(text: string): string {
  const value = text.toLowerCase();
  if (value.includes("verif")) return "stamp stamp-verified";
  if (value.includes("report")) return "stamp stamp-reported";
  if (value.includes("unconf")) return "stamp stamp-unconfirmed";
  return "stamp stamp-expired";
}

/** /gpu-database/ — the approved copy of content/gpu-database.json, rendered
 * in the same article family as /projects/, with the collected test records
 * themselves: the board's own rows regrouped by graphics card, each with its
 * evidence level, its own source link and the date the daily check last
 * confirmed it, plus the tier verdicts those records support. */
export default function GpuDatabasePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const [primaryCta, secondaryCta] = content.ctas;
  const columns = ["Card", "Project", "Test scenario", "Frame rate and settings", "Evidence", "Source", "Last confirmed"];
  const recordCount = boardRows.length;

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
                  {section.id === "the-record-table" ? (
                    <div className="gpu-table-wrap">
                      <table className="gpu-db">
                        <caption>
                          {recordCount} collected test records, grouped by graphics card
                        </caption>
                        <thead>
                          <tr>
                            {columns.map((column) => (
                              <th key={column} scope="col">
                                {column}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {cardGroups.map((group) => (
                            group.rows.map((row) => {
                              const level = row.evidenceLevel ? LEVEL_LABEL[row.evidenceLevel] : undefined;
                              const hint = row.evidenceLevel ? LEVEL_HINT[row.evidenceLevel] : undefined;
                              const [project, build, scenario, result, stamp] = row.cells;
                              return (
                                <tr key={`${row.recordKey}-${project}`}>
                                  <td data-label={columns[0]}>
                                    <span className="gpu-card">{GPU_BY_RECORD[row.recordKey ?? ""]?.card ?? NOT_STATED_GROUP}</span>
                                    {GPU_BY_RECORD[row.recordKey ?? ""]?.tier !== "Not stated" ? (
                                      <span className="gpu-tier">{GPU_BY_RECORD[row.recordKey ?? ""]?.tier}</span>
                                    ) : null}
                                  </td>
                                  <td data-label={columns[1]}>
                                    {row.sourceUrl ? (
                                      <a href={row.sourceUrl}>{project}</a>
                                    ) : (
                                      project
                                    )}
                                    <span className="gpu-build">{build}</span>
                                  </td>
                                  <td data-label={columns[2]}>{scenario}</td>
                                  <td data-label={columns[3]} className="fps">{result}</td>
                                  <td data-label={columns[4]}>
                                    <span className={stateStampClass(stamp)}>{stamp}</span>
                                    {level ? (
                                      <span
                                        className={`stamp level-stamp level-${row.evidenceLevel}`}
                                        title={hint ? t[hint] : undefined}
                                      >
                                        {t[level]}
                                      </span>
                                    ) : null}
                                  </td>
                                  <td data-label={columns[5]}>
                                    {row.sourceUrl ? (
                                      <a href={row.sourceUrl}>{t[sourceLabelKey(row.sourceUrl)]}</a>
                                    ) : (
                                      "—"
                                    )}
                                  </td>
                                  <td data-label={columns[6]}>
                                    {row.observedAt ? formatDay(row.observedAt, localeTag(route.path)) : "—"}
                                  </td>
                                </tr>
                              );
                            })
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  {section.id === "tier-conclusions" ? (
                    <div className="gpu-table-wrap">
                      <table className="gpu-db gpu-tiers">
                        <thead>
                          <tr>
                            <th scope="col">Tier</th>
                            <th scope="col">Cards in the records</th>
                            <th scope="col">Verdict today</th>
                          </tr>
                        </thead>
                        <tbody>
                          {TIER_VERDICTS.map((tier) => (
                            <tr key={tier.tier}>
                              <td data-label="Tier">{tier.tier}</td>
                              <td data-label="Cards in the records">{tier.cards}</td>
                              <td data-label="Verdict today">{tier.verdict}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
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
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
