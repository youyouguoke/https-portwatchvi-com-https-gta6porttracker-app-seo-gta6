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
