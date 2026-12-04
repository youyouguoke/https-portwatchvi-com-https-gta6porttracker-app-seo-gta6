// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's own code writes, in the primary language. */
const primary = {
  // Chrome
  skipToContent: "Skip to content",
  primaryNav: "Primary",
  contactNavLabel: "Contact",
  themeSwitchDark: "Dark mode",
  themeSwitchLight: "Light mode",
  freshnessLabel: "Checked {date} · {time}",
  showLocalTime: "Show local time",
  showUtcTime: "Show UTC time",
  staleSuffix: "may be stale",
  openMenu: "Menu",
  closeMenu: "Close",

  // Home answer block
  verdict: "No.",
  more: "Show more",
  less: "Show less",

  // Board tool
  boardRegion: "Project board",
  boardIntroSummary: "About this board",
  searchLabel: "Find a project",
  searchPlaceholder: "Find a project…",
  emptyQueryPrompt: "Type a project name, code name or stage to search the board.",
  emptyQueryPromptAgain: "The box is still empty — type a project name, code name or stage above, then press Search again.",
  emptySearchHint: "Search covers the board's columns — project, code, furthest point, frame rate and hardware — plus evidence level and each row's source.",
  clearSearch: "Show all rows",
  evidenceLegend: "Filter by evidence",
  searchAction: "Search the board",
  boardWorking: "Searching the board…",
  countOf: "{shown} of {total} projects shown",
  searchedFor: "Searched for \"{query}\"",
  searchedTyped: "Showing matches for \"{query}\" as you type",
  searchedAll: "Showing the full board",
  searchedFilter: "Showing {filter} projects",
  checkedAt: "checked at {time}",
  boardError: "The board data failed to load.",
  boardErrorHint: "The board was last checked {date}. Reload the page to try again.",
  sortProject: "Sort by project name",
  sortChecked: "Sort by checked date",
  sortEvidence: "Sort by evidence level",
  checkedPrefixSmall: "checked",
  staleBadge: "Stale",
  detailsShow: "Details",
  detailsHide: "Close details",
  detailRegion: "{name} details",
  copyLink: "Copy link",
  copyResultsLink: "Copy link to these results",
  copied: "Link copied",
  copyFailed: "Copy failed — copy the address from the bar instead.",
  compare: "Compare",
  comparing: "In comparison",
  compareTitle: "Side-by-side comparison",
  compareHint: "Two projects, the fields that decide the race, checked on the dates shown.",
  compareClear: "Clear comparison",
  comparePending: "{name} is picked — tap Compare on one more row to see them side by side.",
  srcRepo: "Project repository",
  srcArchive: "Archived source",
  srcOfficial: "Official statement",
  srcSession: "PortWatch report",
  srcDmca: "DMCA notice",
  srcOther: "Source",

  // Evidence levels: the four-level source scheme every board row carries
  // (the level chip says what kind of source the claim rests on; the state
  // stamp beside it says what we could re-check).
  levelLegendTitle: "Evidence levels",
  levelLegendIntro: "Every row carries two marks: the state stamp says what we could re-check, and the level chip says what kind of source its claim rests on.",
  levelOfficial: "Official statement",
  levelRepo: "Verifiable repo",
  levelAuthor: "Author claim",
  levelRumor: "Community rumor",
  levelOfficialHint: "Said in an official record: Rockstar, Take-Two or the platform's own log.",
  levelRepoHint: "The claim's proof sits in a public repository anyone can open.",
  levelAuthorHint: "The project's own words — its README, post or demo.",
  levelRumorHint: "Third-party reports only; nothing primary is left to open.",

  // Contact form
  formHeading: "Send a message",
  topicLabel: "Topic",
  topicPlaceholder: "Choose a topic",
  topicCorrection: "Row correction",
  topicDeadSource: "Dead source",
  topicNewProject: "Missing project",
  topicOther: "Something else",
  messageLabel: "Message",
  messagePlaceholder: "What did you find? Paste the link or describe the row.",
  messageRequired: "Write your message first.",
  emailLabel: "Email (optional)",
  emailHelp: "Only used to reply to you. Leave it out for an anonymous report.",
  emailInvalid: "That email address does not look right.",
  send: "Send message",
  sending: "Sending…",
  sentOk: "Message received — thank you. Corrections are answered first.",
  sentFail: "The message could not be sent. Try again in a moment.",

  // Legal pages
  lastUpdated: "Last updated {date}",
  backToBoard: "Back to today's board",
  dmcaLinkLabel: "Take-Two DMCA notice, 24 Nov 2026",
  detailChecked: "Checked",
  faqHeading: "Frequently asked questions",
  methodologyLink: "The method behind the board: how rows are graded, sourced and corrected",
  projectsDirectory: "The full projects list: every project's state, evidence and delisted history",
  safetyGuideLink: "Is the GTA 6 PC port safe? What the evidence shows",
  pcReleaseDateLink: "When is GTA 6 coming to PC? The official status",
  changelogLink: "The changelog: every board update, newest first",
  contactPageLink: "The contact page: corrections, tips and press questions",
  aboutLink: "Who runs GTA 6 Port Radar: independence, scope and how to reach us",
  figHeroAlt: "A dark room at night with a single computer monitor glowing over a desk",
  figHeroCaption: "Checked alone, at night, on a screen — the moment this board is built for. Photo: Phil Desforges via Pexels.",
  figTimelineCaption: "The city at night — the open world every project on this board is trying to reach. Photo: Pexels.",
  figTechnicalCaption: "Frame rates on this board are only meaningful next to the machine they were measured on. Photo: Armando Are via Pexels.",
  figSourcesCaption: "Verified numbers come from watched sessions and published records, not from forum chatter. Photo: Pexels.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
