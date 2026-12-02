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
  emptySearchHint: "Search covers the board's columns — project, code, furthest point, frame rate and hardware — plus evidence level and each row's source.",
  clearSearch: "Show all rows",
  evidenceLegend: "Filter by evidence",
  searchAction: "Search the board",
  countOf: "{shown} of {total} projects shown",
  searchedFor: "Searched for \"{query}\"",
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
  srcTracker: "Tracker report",
  srcProject: "Project page",
  srcSession: "Session record",
  srcDmca: "DMCA notice",
  srcOther: "Source",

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
  es: {
    // Chrome
    skipToContent: "Saltar al contenido",
    primaryNav: "Navegación principal",
    contactNavLabel: "Contacto",
    themeSwitchDark: "Modo oscuro",
    themeSwitchLight: "Modo claro",
    freshnessLabel: "Revisado el {date} · {time}",
    showLocalTime: "Mostrar hora local",
    showUtcTime: "Mostrar hora UTC",
    staleSuffix: "puede estar desactualizado",
    openMenu: "Menú",
    closeMenu: "Cerrar",

    // Home answer block
    verdict: "No.",
    more: "Mostrar más",
    less: "Mostrar menos",

    // Board tool
    boardRegion: "Tablero de proyectos",
    boardIntroSummary: "Acerca de este tablero",
    searchLabel: "Buscar un proyecto",
    searchPlaceholder: "Busca un proyecto…",
    emptySearchHint: "La búsqueda cubre las columnas del tablero — proyecto, código, punto más avanzado, tasa de cuadros y hardware — además del nivel de evidencia y la fuente de cada fila.",
    clearSearch: "Mostrar todas las filas",
    evidenceLegend: "Filtrar por evidencia",
    searchAction: "Buscar en el tablero",
    countOf: "Mostrando {shown} de {total} proyectos",
    searchedFor: "Búsqueda de \"{query}\"",
    searchedAll: "Mostrando el tablero completo",
    searchedFilter: "Mostrando proyectos {filter}",
    checkedAt: "revisado a las {time}",
    boardError: "No se pudieron cargar los datos del tablero.",
    boardErrorHint: "El tablero se revisó por última vez el {date}. Recarga la página para intentarlo de nuevo.",
    sortProject: "Ordenar por nombre del proyecto",
    sortChecked: "Ordenar por fecha de revisión",
    sortEvidence: "Ordenar por nivel de evidencia",
    checkedPrefixSmall: "revisado",
    staleBadge: "Desactualizado",
    detailsShow: "Detalles",
    detailsHide: "Cerrar detalles",
    detailRegion: "Detalles de {name}",
    copyLink: "Copiar enlace",
    copyResultsLink: "Copiar enlace a estos resultados",
    copied: "Enlace copiado",
    copyFailed: "No se pudo copiar — copia la dirección de la barra de direcciones.",
    compare: "Comparar",
    comparing: "En comparación",
    compareTitle: "Comparación lado a lado",
    compareHint: "Dos proyectos, los datos que deciden la carrera, revisados en las fechas indicadas.",
    compareClear: "Limpiar comparación",
    srcTracker: "Reporte del tracker",
    srcProject: "Página del proyecto",
    srcSession: "Registro de sesión",
    srcDmca: "Aviso DMCA",
    srcOther: "Fuente",

    // Contact form
    formHeading: "Enviar un mensaje",
    topicLabel: "Tema",
    topicPlaceholder: "Elige un tema",
    topicCorrection: "Corrección de fila",
    topicDeadSource: "Fuente caída",
    topicNewProject: "Proyecto faltante",
    topicOther: "Otra cosa",
    messageLabel: "Mensaje",
    messagePlaceholder: "¿Qué encontraste? Pega el enlace o describe la fila.",
    messageRequired: "Escribe tu mensaje primero.",
    emailLabel: "Correo electrónico (opcional)",
    emailHelp: "Solo se usa para responderte. Déjalo vacío para un reporte anónimo.",
    emailInvalid: "Ese correo electrónico no parece correcto.",
    send: "Enviar mensaje",
    sending: "Enviando…",
    sentOk: "Mensaje recibido — gracias. Las correcciones se responden primero.",
    sentFail: "No se pudo enviar el mensaje. Inténtalo de nuevo en un momento.",

    // Legal pages
    lastUpdated: "Última actualización: {date}",
    backToBoard: "Volver al tablero de hoy",
    dmcaLinkLabel: "Aviso DMCA de Take-Two, 24 nov 2026",
    detailChecked: "Revisado",
    faqHeading: "Preguntas frecuentes",
    methodologyLink: "El método detrás del tablero: cómo se clasifican, documentan y corrigen las filas",
    projectsDirectory: "La lista completa de proyectos: estado, evidencia e historial de retiradas de cada proyecto",
    safetyGuideLink: "¿Es seguro el port de GTA 6 para PC? Lo que muestra la evidencia",
    pcReleaseDateLink: "¿Cuándo llega GTA 6 a PC? El estado oficial",
    changelogLink: "El registro de cambios: cada actualización del tablero, la más reciente primero",
    contactPageLink: "La página de contacto: correcciones, datos y preguntas de prensa",
    aboutLink: "Quién opera GTA 6 Port Radar: independencia, alcance y cómo contactarnos",
    figHeroAlt: "Un cuarto oscuro de noche con un solo monitor de computadora iluminando un escritorio",
    figHeroCaption: "Revisado en soledad, de noche, frente a una pantalla — el momento para el que se construye este tablero. Foto: Phil Desforges vía Pexels.",
    figTimelineCaption: "La ciudad de noche — el mundo abierto al que intenta llegar cada proyecto de este tablero. Foto: Pexels.",
    figTechnicalCaption: "Las tasas de cuadros en este tablero solo tienen sentido junto a la máquina en la que se midieron. Foto: Armando Are vía Pexels.",
    figSourcesCaption: "Las cifras verificadas provienen de sesiones observadas y registros publicados, no de rumores de foros. Foto: Pexels.",
  },
  ru: {
    // Chrome
    skipToContent: "Перейти к содержимому",
    primaryNav: "Основная навигация",
    contactNavLabel: "Контакты",
    themeSwitchDark: "Тёмная тема",
    themeSwitchLight: "Светлая тема",
    freshnessLabel: "Проверено {date} · {time}",
    showLocalTime: "Показывать местное время",
    showUtcTime: "Показывать время UTC",
    staleSuffix: "может устареть",
    openMenu: "Меню",
    closeMenu: "Закрыть",

    // Home answer block
    verdict: "Нет.",
    more: "Показать больше",
    less: "Показать меньше",

    // Board tool
    boardRegion: "Доска проектов",
    boardIntroSummary: "Об этой доске",
    searchLabel: "Найти проект",
    searchPlaceholder: "Найти проект…",
    emptySearchHint: "Поиск охватывает колонки доски — проект, код, наиболее продвинутый этап, частоту кадров и железо — а также уровень доказательств и источник каждой строки.",
    clearSearch: "Показать все строки",
    evidenceLegend: "Фильтр по уровню доказательств",
    searchAction: "Искать по доске",
    countOf: "Показано {shown} из {total} проектов",
    searchedFor: "Поиск по запросу «{query}»",
    searchedAll: "Показана вся доска",
    searchedFilter: "Показаны проекты: {filter}",
    checkedAt: "проверено в {time}",
    boardError: "Не удалось загрузить данные доски.",
    boardErrorHint: "Доска в последний раз проверялась {date}. Перезагрузите страницу и попробуйте снова.",
    sortProject: "Сортировать по названию проекта",
    sortChecked: "Сортировать по дате проверки",
    sortEvidence: "Сортировать по уровню доказательств",
    checkedPrefixSmall: "проверено",
    staleBadge: "Устарело",
    detailsShow: "Подробнее",
    detailsHide: "Скрыть подробности",
    detailRegion: "Подробности о {name}",
    copyLink: "Скопировать ссылку",
    copyResultsLink: "Скопировать ссылку на эти результаты",
    copied: "Ссылка скопирована",
    copyFailed: "Не удалось скопировать — скопируйте адрес из адресной строки.",
    compare: "Сравнить",
    comparing: "В сравнении",
    compareTitle: "Сравнение рядом",
    compareHint: "Два проекта, параметры, решающие исход гонки, проверены на указанные даты.",
    compareClear: "Очистить сравнение",
    srcTracker: "Отчёт трекера",
    srcProject: "Страница проекта",
    srcSession: "Запись сессии",
    srcDmca: "Уведомление DMCA",
    srcOther: "Источник",

    // Contact form
    formHeading: "Отправить сообщение",
    topicLabel: "Тема",
    topicPlaceholder: "Выберите тему",
    topicCorrection: "Исправление строки",
    topicDeadSource: "Мёртвая ссылка",
    topicNewProject: "Отсутствующий проект",
    topicOther: "Другое",
    messageLabel: "Сообщение",
    messagePlaceholder: "Что вы нашли? Вставьте ссылку или опишите строку.",
    messageRequired: "Сначала напишите сообщение.",
    emailLabel: "Электронная почта (необязательно)",
    emailHelp: "Используется только для ответа вам. Оставьте пустым для анонимного сообщения.",
    emailInvalid: "Этот адрес электронной почты выглядит неверным.",
    send: "Отправить сообщение",
    sending: "Отправка…",
    sentOk: "Сообщение получено — спасибо. Сначала мы отвечаем на исправления.",
    sentFail: "Сообщение не удалось отправить. Попробуйте снова через некоторое время.",

    // Legal pages
    lastUpdated: "Последнее обновление {date}",
    backToBoard: "Назад к сегодняшней доске",
    dmcaLinkLabel: "Уведомление DMCA от Take-Two, 24 нояб. 2026",
    detailChecked: "Проверено",
    faqHeading: "Частые вопросы",
    methodologyLink: "Методика доски: как строки получают оценку, источники и исправления",
    projectsDirectory: "Полный список проектов: состояние, доказательства и история удалённых проектов",
    safetyGuideLink: "Безопасен ли порт GTA 6 на PC? Что показывают доказательства",
    pcReleaseDateLink: "Когда GTA 6 выйдет на PC? Официальный статус",
    changelogLink: "Журнал изменений: каждое обновление доски, сначала самые свежие",
    contactPageLink: "Страница контактов: исправления, новости и вопросы прессы",
    aboutLink: "Кто ведёт GTA 6 Port Radar: независимость, рамки и как с нами связаться",
    figHeroAlt: "Тёмная комната ночью с единственным светящимся монитором компьютера над столом",
    figHeroCaption: "Проверка в одиночестве, ночью, перед экраном — ради этого момента и создана эта доска. Фото: Phil Desforges через Pexels.",
    figTimelineCaption: "Город ночью — открытый мир, до которого пытается добраться каждый проект на этой доске. Фото: Pexels.",
    figTechnicalCaption: "Частота кадров на этой доске имеет смысл только вместе с машиной, на которой её измеряли. Фото: Armando Are через Pexels.",
    figSourcesCaption: "Подтверждённые цифры берутся из наблюдаемых сессий и опубликованных записей, а не из форумных слухов. Фото: Pexels.",
  },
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
    countOf: "已显示 {total} 个项目中的 {shown} 个",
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
    srcTracker: "追踪器报告",
    srcProject: "项目页面",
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
