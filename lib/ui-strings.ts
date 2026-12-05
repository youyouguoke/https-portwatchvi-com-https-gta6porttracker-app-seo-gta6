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
  optionAllRows: "All rows",
  optionActive: "Active",
  optionExpired: "Expired or taken down",
  optionUnconfirmed: "Unconfirmed",
  stampVerified: "Verified",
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
const translations: Record<string, Partial<UiStrings>> = {
  zh: {
    // Chrome
    skipToContent: "跳转到主要内容",
    primaryNav: "主导航",
    contactNavLabel: "联系我们",
    themeSwitchDark: "深色模式",
    themeSwitchLight: "浅色模式",
    freshnessLabel: "检查于 {date} · {time}",
    showLocalTime: "显示本地时间",
    showUtcTime: "显示 UTC 时间",
    staleSuffix: "可能已过时",
    openMenu: "菜单",
    closeMenu: "关闭",

    // Home answer block
    verdict: "没有。",
    more: "显示更多",
    less: "显示更少",

    // Board tool
    boardRegion: "项目看板",
    boardIntroSummary: "关于本看板",
    searchLabel: "查找项目",
    searchPlaceholder: "查找项目…",
    emptySearchHint: "搜索覆盖看板的各列——项目、代号、进展最远的阶段、帧率和硬件——以及证据等级和每行的来源。",
    clearSearch: "显示所有行",
    evidenceLegend: "按证据等级筛选",
    searchAction: "搜索看板",
    countOf: "已显示 {total} 个项目中的 {shown} 个 · {shown} of {total} projects shown",
    searchedFor: "搜索“{query}”",
    searchedAll: "正在显示完整看板",
    searchedFilter: "正在显示 {filter} 项目",
    checkedAt: "检查于 {time}",
    boardError: "看板数据加载失败。",
    boardErrorHint: "看板上次检查时间为 {date}。请刷新页面重试。",
    sortProject: "按项目名称排序",
    sortChecked: "按检查日期排序",
    sortEvidence: "按证据等级排序",
    checkedPrefixSmall: "检查于",
    staleBadge: "已过时",
    detailsShow: "详情",
    detailsHide: "收起详情",
    detailRegion: "{name} 的详情",
    copyLink: "复制链接",
    copyResultsLink: "复制这些结果的链接",
    copied: "链接已复制",
    copyFailed: "复制失败——请从地址栏复制地址。",
    compare: "对比",
    comparing: "对比中",
    compareTitle: "并排对比",
    compareHint: "两个项目，决定竞赛走向的各项指标，检查日期如图所示。",
    compareClear: "清除对比",
    srcSession: "会话记录",
    srcDmca: "DMCA 通知",
    srcOther: "来源",

    // Contact form
    formHeading: "发送留言",
    topicLabel: "主题",
    topicPlaceholder: "选择一个主题",
    topicCorrection: "行内容更正",
    topicDeadSource: "失效来源",
    topicNewProject: "缺失的项目",
    topicOther: "其他事项",
    messageLabel: "留言内容",
    messagePlaceholder: "你发现了什么？粘贴链接或描述那一行。",
    messageRequired: "请先填写留言内容。",
    emailLabel: "邮箱（选填）",
    emailHelp: "仅用于回复你。匿名举报可留空。",
    emailInvalid: "该邮箱地址看起来不正确。",
    send: "发送留言",
    sending: "发送中…",
    sentOk: "留言已收到——谢谢。更正类留言会优先处理。",
    sentFail: "留言发送失败，请稍后再试。",

    // Legal pages
    lastUpdated: "最后更新于 {date}",
    backToBoard: "返回今日看板",
    dmcaLinkLabel: "Take-Two DMCA 通知，2026 年 11 月 24 日",
    detailChecked: "已检查",
    faqHeading: "常见问题",
    methodologyLink: "看板背后的方法：各行如何评级、取证和更正",
    projectsDirectory: "完整项目列表：每个项目的状态、证据和下架历史",
    safetyGuideLink: "GTA 6 PC 移植版安全吗？证据说明了什么",
    pcReleaseDateLink: "GTA 6 什么时候登陆 PC？官方状态",
    changelogLink: "更新日志：看板的每次更新，最新在前",
    contactPageLink: "联系页面：更正、爆料和媒体咨询",
    aboutLink: "谁在运营 GTA 6 Port Radar：独立性、范围及联系方式",
    figHeroAlt: "夜晚昏暗的房间里，桌面上只有一台发光的电脑显示器",
    figHeroCaption: "独自一人、在深夜、对着屏幕核查——这块看板正是为这个时刻而建。照片：Phil Desforges，来自 Pexels。",
    figTimelineCaption: "夜晚的城市——看板上每个项目都试图抵达的开放世界。照片：Pexels。",
    figTechnicalCaption: "看板上的帧率只有与测量所用的机器放在一起才有意义。照片：Armando Are，来自 Pexels。",
    figSourcesCaption: "已验证的数字来自有记录的实测会话和公开记录，而不是论坛传言。照片：Pexels。",
  boardWorking: "正在搜索榜单…",
  comparePending: "已选中 {name}——再点一行的「对比」即可并排查看。",
  emptyQueryPrompt: "输入项目名、代号或进度阶段来搜索榜单。",
  emptyQueryPromptAgain: "换个关键词，或点「显示全部行」查看整张榜单。",
  levelLegendTitle: "证据等级",
  levelLegendIntro: "每行都带着等级标签，说明其说法来自哪类来源。",
  levelOfficial: "官方声明",
  levelOfficialHint: "Rockstar 或 Take-Two 的公开记录。",
  levelRepo: "可验证仓库",
  levelRepoHint: "公开仓库或其 README，可自行打开核对。",
  levelAuthor: "作者说法",
  levelAuthorHint: "项目作者本人的报告，尚无独立佐证。",
  levelRumor: "社区传闻",
  levelRumorHint: "论坛或聊天群流传，未获作者确认。",
  searchedTyped: "搜索：",
  srcRepo: "项目仓库",
  srcArchive: "存档来源",
  srcOfficial: "官方声明",
  optionAllRows: "全部行",
  optionActive: "活跃",
  optionExpired: "已下架或过期",
  optionUnconfirmed: "未确认",
  stampVerified: "已验证",
  },
  de: {
    // Chrome
    skipToContent: "Zum Inhalt springen",
    primaryNav: "Hauptnavigation",
    contactNavLabel: "Kontakt",
    themeSwitchDark: "Dunkler Modus",
    themeSwitchLight: "Heller Modus",
    freshnessLabel: "Geprüft am {date} · {time}",
    showLocalTime: "Lokalzeit anzeigen",
    showUtcTime: "UTC-Zeit anzeigen",
    staleSuffix: "könnte veraltet sein",
    openMenu: "Menü",
    closeMenu: "Schließen",

    // Home answer block
    verdict: "Nein.",
    more: "Mehr anzeigen",
    less: "Weniger anzeigen",

    // Board tool
    boardRegion: "Projekt-Board",
    boardIntroSummary: "Über dieses Board",
    searchLabel: "Projekt finden",
    searchPlaceholder: "Projekt finden…",
    emptySearchHint: "Die Suche durchsucht die Spalten des Boards — Projekt, Codename, weitester Meilenstein, Bildrate und Hardware — sowie das Belegniveau und die Quelle jeder Zeile.",
    clearSearch: "Alle Zeilen anzeigen",
    evidenceLegend: "Nach Belegen filtern",
    searchAction: "Board durchsuchen",
    countOf: "{shown} von {total} Projekten angezeigt · {shown} of {total} projects shown",
    searchedFor: "Gesucht nach „{query}“",
    searchedAll: "Das gesamte Board wird angezeigt",
    searchedFilter: "Es werden {filter}-Projekte angezeigt",
    checkedAt: "geprüft um {time}",
    boardError: "Die Board-Daten konnten nicht geladen werden.",
    boardErrorHint: "Das Board wurde zuletzt am {date} geprüft. Lade die Seite neu, um es erneut zu versuchen.",
    sortProject: "Nach Projektname sortieren",
    sortChecked: "Nach Prüfdatum sortieren",
    sortEvidence: "Nach Belegniveau sortieren",
    checkedPrefixSmall: "geprüft",
    staleBadge: "Veraltet",
    detailsShow: "Details",
    detailsHide: "Details schließen",
    detailRegion: "Details zu {name}",
    copyLink: "Link kopieren",
    copyResultsLink: "Link zu diesen Ergebnissen kopieren",
    copied: "Link kopiert",
    copyFailed: "Kopieren fehlgeschlagen — kopiere stattdessen die Adresse aus der Adressleiste.",
    compare: "Vergleichen",
    comparing: "Im Vergleich",
    compareTitle: "Direktvergleich",
    compareHint: "Zwei Projekte, die Daten, über die das Rennen entschieden wird, geprüft an den angegebenen Daten.",
    compareClear: "Vergleich zurücksetzen",
    srcSession: "Session-Protokoll",
    srcDmca: "DMCA-Hinweis",
    srcOther: "Quelle",

    // Contact form
    formHeading: "Nachricht senden",
    topicLabel: "Thema",
    topicPlaceholder: "Thema auswählen",
    topicCorrection: "Korrektur einer Zeile",
    topicDeadSource: "Tote Quelle",
    topicNewProject: "Fehlendes Projekt",
    topicOther: "Sonstiges",
    messageLabel: "Nachricht",
    messagePlaceholder: "Was hast du gefunden? Füge den Link ein oder beschreibe die Zeile.",
    messageRequired: "Schreib zuerst deine Nachricht.",
    emailLabel: "E-Mail (optional)",
    emailHelp: "Wird nur verwendet, um dir zu antworten. Lasse das Feld für eine anonyme Meldung leer.",
    emailInvalid: "Diese E-Mail-Adresse sieht nicht richtig aus.",
    send: "Nachricht senden",
    sending: "Wird gesendet…",
    sentOk: "Nachricht erhalten — danke. Korrekturen werden zuerst beantwortet.",
    sentFail: "Die Nachricht konnte nicht gesendet werden. Versuche es gleich noch einmal.",

    // Legal pages
    lastUpdated: "Zuletzt aktualisiert am {date}",
    backToBoard: "Zurück zum heutigen Board",
    dmcaLinkLabel: "Take-Two DMCA-Hinweis, 24. Nov. 2026",
    detailChecked: "Geprüft",
    faqHeading: "Häufige Fragen",
    methodologyLink: "Die Methode hinter dem Board: wie Zeilen eingestuft, belegt und korrigiert werden",
    projectsDirectory: "Die vollständige Projektliste: Status, Belege und Entfernungs-Historie jedes Projekts",
    safetyGuideLink: "Ist der GTA 6 PC-Port sicher? Was die Belege zeigen",
    pcReleaseDateLink: "Wann erscheint GTA 6 für den PC? Der offizielle Stand",
    changelogLink: "Das Änderungsprotokoll: jedes Update des Boards, neueste zuerst",
    contactPageLink: "Die Kontaktseite: Korrekturen, Hinweise und Presseanfragen",
    aboutLink: "Wer hinter GTA 6 Port Radar steht: Unabhängigkeit, Umfang und Kontaktmöglichkeiten",
    figHeroAlt: "Ein dunkler Raum bei Nacht, in dem ein einzelner leuchtender Computermonitor über einem Schreibtisch steht",
    figHeroCaption: "Allein, bei Nacht, vor dem Bildschirm geprüft — genau für diesen Moment ist dieses Board gebaut. Foto: Phil Desforges via Pexels.",
    figTimelineCaption: "Die Stadt bei Nacht — die offene Welt, die jedes Projekt auf diesem Board zu erreichen versucht. Foto: Pexels.",
    figTechnicalCaption: "Bildraten auf diesem Board sind nur zusammen mit der Maschine aussagekräftig, auf der sie gemessen wurden. Foto: Armando Are via Pexels.",
    figSourcesCaption: "Verifizierte Zahlen stammen aus beobachteten Sessions und veröffentlichten Protokollen, nicht aus Forengerüchten. Foto: Pexels.",
  boardWorking: "Board wird durchsucht…",
  comparePending: "{name} ausgewählt — tippe auf einer weiteren Zeile auf „Vergleichen“, um sie nebeneinander zu sehen.",
  emptyQueryPrompt: "Projektname, Codename oder Meilenstein eingeben, um das Board zu durchsuchen.",
  emptyQueryPromptAgain: "Anderen Suchbegriff versuchen oder „Alle Zeilen anzeigen“ wählen.",
  levelLegendTitle: "Evidenzstufen",
  levelLegendIntro: "Jede Zeile trägt eine Stufe, die sagt, welche Art von Quelle ihre Aussage stützt.",
  levelOfficial: "Offizielle Aussage",
  levelOfficialHint: "Öffentlicher Datensatz von Rockstar oder Take-Two.",
  levelRepo: "Überprüfbares Repo",
  levelRepoHint: "Öffentliches Repository oder README, jederzeit selbst prüfbar.",
  levelAuthor: "Autor-Angabe",
  levelAuthorHint: "Bericht des Projekt-Autors, noch ohne unabhängige Bestätigung.",
  levelRumor: "Gerücht",
  levelRumorHint: "Forum- oder Chat-Gerücht, vom Autor nicht bestätigt.",
  searchedTyped: "Suche:",
  srcRepo: "Projekt-Repository",
  srcArchive: "Archivierte Quelle",
  optionAllRows: "Alle Zeilen",
  optionActive: "Aktiv",
  optionExpired: "Abgelaufen oder entfernt",
  optionUnconfirmed: "Unbestätigt",
  stampVerified: "Verifiziert",
  srcOfficial: "Offizielle Aussage",
  },
};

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
