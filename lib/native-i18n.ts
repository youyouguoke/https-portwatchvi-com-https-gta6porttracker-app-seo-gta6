// UI strings for the native tracker components (dashboard, directory,
// compare, event log, detail tables) in every language the site serves.
// Page prose lives in content/*.json; this module is only the component
// chrome. Data VALUES (stage ids, evidence levels, change types, status) stay
// in English inside data/*.json — these maps translate their DISPLAY only,
// so filters and comparisons never break across locales.
//
// A page knows its locale (NativeRouteProps.locale) and calls ns(locale);
// English is the default when no locale is present.

import type { SiteLocale } from "./site-config";

export type NativeStrings = {
  /** Display names keyed by the data values in data/*.json. */
  evidence: Record<string, string>;
  evidenceLevels: Record<string, string>;
  stages: Record<string, string>;
  projectStatus: Record<string, string>;
  changeTypes: Record<string, string>;
  home: {
    officialStatus: string;
    communityProgress: string;
    projectsTracked: string;
    playable: string;
    verifiedBenchmark: string;
    verifiedBenchmarks: string;
    verifiedStamp: string;
    pcVersionAnnounced: string;
    noPcVersionAnnounced: string;
    consoleSinceChecked: string; // "console only since {date} · checked {date}"
    furthestConfirmed: string;
  };
  dashboard: {
    title: string;
    trackedProjects: string;
    trackedNote: string;
    playableProjects: string;
    playableNote: string;
    verifiedBenchmarks: string;
    benchmarksNote: string;
    updates30: string;
    dataAsOf: string; // "Data as of {date}"
    ladderTitle: string;
    ladderEmpty: string;
    projectsAtStage: string; // "{count} projects at {stage}"
    offLadderOne: string;
    offLadderOther: string;
    allConfirmed: string;
    leaderboardTitle: string;
    colProject: string;
    colStage: string;
    colEvidence: string;
    colLastVerified: string;
    colReportedFps: string;
    notConfirmed: string;
    details: string;
    leaderboardNote: string;
    recentChanges: string;
    source: string;
    changesOnRecord: string; // "{count} reviewed events on record. The full dated log lives on"
    theChangelog: string;
    gpuTitle: string;
    colGpu: string;
    colScene: string;
    colResolution: string;
    colFps: string;
    gpuNote: string; // ends before the methodology link
    theMethodology: string;
    gpuEmpty: string;
    methodTitle: string;
    methodBody: string; // "{status}" slot
    pcAnnounced: string;
    noPcAnnounced: string;
    readMethodology: string;
  };
  directory: {
    ariaLabel: string;
    filterStage: string;
    allStages: string;
    filterEvidence: string;
    allLevels: string;
    filterStatus: string;
    allStatuses: string;
    sortLabel: string;
    sortStageEvidence: string;
    sortEvidence: string;
    sortRecentlyVerified: string;
    countOf: string; // "{shown} of {total} projects · data as of {date}"
    stageNotConfirmed: string;
    verifiedPrefix: string; // "verified {date}"
    noMatch: string;
    clearFilters: string;
    viewDetails: string;
  };
  compare: {
    projectN: string; // "Project {n}"
    addAnother: string;
    remove: string;
    empty: string;
    pickTwo: string;
    colField: string;
    fieldStage: string;
    fieldEvidence: string;
    fieldStatus: string;
    fieldStars: string;
    fieldLastVerified: string;
    fieldLastChange: string;
    fieldFps: string;
    fieldPlayable: string;
    fpsNote: string;
    source: string;
  };
  eventLog: {
    filterType: string;
    filterProject: string;
    allTypes: string;
    allProjects: string;
    eventsCount: string; // "{shown} of {total} events"
    noMatch: string;
    clearFilters: string;
    copyEventLink: string;
    source: string;
    ariaLabel: string;
  };
  copy: { copy: string; copied: string; failed: string };
  gpuDb: { colProject: string; colScene: string; colResolution: string; colEvidence: string };
  projectsPage: { colProject: string; colState: string; colFurthest: string; colFps: string; colChecked: string; colEvidence: string };
};

const en: NativeStrings = {
  evidence: { Verified: "Verified", Reported: "Reported", Unconfirmed: "Unconfirmed" },
  evidenceLevels: {
    E1: "E1 · Primary evidence",
    E2: "E2 · Independent reproducible",
    E3: "E3 · Author report",
    E4: "E4 · Community relay",
    E5: "E5 · Unverified claim",
  },
  stages: { research: "Research", boot: "Boot", menu: "Menu", gameplay: "Gameplay", playable: "Playable", stable: "Stable", unknown: "Unknown" },
  projectStatus: { active: "Active", inactive: "Inactive", archived: "Archived", "taken-down": "Taken down", unknown: "Unknown" },
  changeTypes: {
    stage_changed: "Stage changed",
    evidence_upgrade: "Evidence upgraded",
    new_benchmark: "New benchmark",
    taken_down: "Project taken down",
    status_change: "Status change",
    new_project: "New project",
    data_correction: "Data correction",
    project_archived: "Project archived",
    data_corrected: "Data corrected",
  },
  home: {
    officialStatus: "Official release status",
    communityProgress: "Community port progress",
    projectsTracked: "projects tracked",
    playable: "playable",
    verifiedBenchmark: "verified benchmark",
    verifiedBenchmarks: "verified benchmarks",
    verifiedStamp: "Verified",
    pcVersionAnnounced: "PC version announced",
    noPcVersionAnnounced: "No PC version announced",
    consoleSinceChecked: "console only since {date} · checked {date}",
    furthestConfirmed: "Furthest confirmed: Gameplay, not playable",
  },
  dashboard: {
    title: "The board in numbers",
    trackedProjects: "Tracked projects",
    trackedNote: "Public rows with a checkable state",
    playableProjects: "Playable projects",
    playableNote: "Confirmed playable or stable — none so far",
    verifiedBenchmarks: "Verified benchmarks",
    benchmarksNote: "FPS records with primary or independent evidence",
    updates30: "Updates, last 30 days",
    dataAsOf: "Data as of {date}",
    ladderTitle: "Where projects stand on the ladder",
    ladderEmpty: "No tracked project has confirmed the dashed stages yet.",
    projectsAtStage: "{count} projects at {stage}",
    offLadderOne: "{count} further project has no publicly confirmed rung ({names}) — a takedown or a vanished repository is not a stage.",
    offLadderOther: "{count} further projects have no publicly confirmed rung ({names}) — a takedown or a vanished repository is not a stage.",
    allConfirmed: "Every tracked project has a publicly confirmed rung.",
    leaderboardTitle: "Project leaderboard",
    colProject: "Project",
    colStage: "Stage",
    colEvidence: "Evidence",
    colLastVerified: "Last verified",
    colReportedFps: "Reported FPS",
    notConfirmed: "Not confirmed",
    details: "Details",
    leaderboardNote: "Ordered by confirmed stage, then evidence level, then verification date — never by an author's own percentage. Each project keeps its own page with the full change history.",
    recentChanges: "Recent changes",
    source: "Source",
    changesOnRecord: "{count} reviewed events on record. The full dated log lives on",
    theChangelog: "the changelog",
    gpuTitle: "GPU test records",
    colGpu: "GPU",
    colScene: "Scene",
    colResolution: "Resolution",
    colFps: "FPS",
    gpuNote: "These rows come from different projects, scenes and machines, so they are records, not a ranking. Direct GPU comparison only happens under identical conditions — same project, scene, resolution and settings — per",
    theMethodology: "the methodology",
    gpuEmpty: "No GPU-attributed benchmark records yet. Figures appear here only when a source names the hardware.",
    methodTitle: "How these numbers are made",
    methodBody: "Sources are checked daily by a person; every figure carries an evidence level and a check date. Automatic collection finds changes, AI drafts summaries, and a human approves anything that moves a project's state. Official status ({status}) and community progress are always reported separately.",
    pcAnnounced: "PC announced",
    noPcAnnounced: "no PC version announced",
    readMethodology: "Read the full methodology",
  },
  directory: {
    ariaLabel: "Project directory",
    filterStage: "Development stage",
    allStages: "All stages",
    filterEvidence: "Evidence level",
    allLevels: "All levels",
    filterStatus: "Project status",
    allStatuses: "All statuses",
    sortLabel: "Sort by",
    sortStageEvidence: "Confirmed stage",
    sortEvidence: "Evidence level",
    sortRecentlyVerified: "Recently verified",
    countOf: "{shown} of {total} projects · data as of {date}",
    stageNotConfirmed: "Stage not confirmed",
    verifiedPrefix: "verified {date}",
    noMatch: "No projects match these filters.",
    clearFilters: "Clear filters",
    viewDetails: "View details →",
  },
  compare: {
    projectN: "Project {n}",
    addAnother: "Add another project",
    remove: "Remove",
    empty: "No project selected.",
    pickTwo: "Pick at least two projects to compare.",
    colField: "Field",
    fieldStage: "Stage",
    fieldEvidence: "Evidence level",
    fieldStatus: "Status",
    fieldStars: "Repo stars (at last check)",
    fieldLastVerified: "Last verified",
    fieldLastChange: "Last recorded change",
    fieldFps: "FPS on record *",
    fieldPlayable: "Playable",
    fpsNote: "* FPS entries come from different machines, scenes and settings — read each cell on its own; they are not comparable across columns. Only benchmarks sharing project, scene, resolution, settings and method may be ranked (see Methodology).",
    source: "Source",
  },
  eventLog: {
    filterType: "Event type",
    filterProject: "Project",
    allTypes: "All types",
    allProjects: "All projects",
    eventsCount: "{shown} of {total} events",
    noMatch: "No events match these filters.",
    clearFilters: "Clear filters",
    copyEventLink: "Copy event link",
    source: "Source",
    ariaLabel: "Change event log",
  },
  copy: { copy: "Copy link", copied: "Copied", failed: "Copy failed" },
  gpuDb: { colProject: "Project", colScene: "Scene", colResolution: "Resolution", colEvidence: "Evidence" },
  projectsPage: { colProject: "Project", colState: "State", colFurthest: "Furthest point", colFps: "FPS on record", colChecked: "Checked", colEvidence: "Evidence" },
};

const es: NativeStrings = {
  evidence: { Verified: "Verificado", Reported: "Reportado", Unconfirmed: "Sin confirmar" },
  evidenceLevels: {
    E1: "E1 · Evidencia primaria",
    E2: "E2 · Independiente reproducible",
    E3: "E3 · Declaración del autor",
    E4: "E4 · Relato de la comunidad",
    E5: "E5 · Afirmación sin verificar",
  },
  stages: { research: "Investigación", boot: "Arranque", menu: "Menú", gameplay: "Jugabilidad", playable: "Jugable", stable: "Estable", unknown: "Sin datos" },
  projectStatus: { active: "Activo", inactive: "Inactivo", archived: "Archivado", "taken-down": "Retirado", unknown: "Desconocido" },
  changeTypes: {
    stage_changed: "Cambio de etapa",
    evidence_upgrade: "Evidencia mejorada",
    new_benchmark: "Nuevo benchmark",
    taken_down: "Proyecto retirado",
    status_change: "Cambio de estado",
    new_project: "Proyecto nuevo",
    data_correction: "Corrección de datos",
    project_archived: "Proyecto archivado",
    data_corrected: "Dato corregido",
  },
  home: {
    officialStatus: "Estado oficial del lanzamiento",
    communityProgress: "Progreso del port comunitario",
    projectsTracked: "proyectos rastreados",
    playable: "jugable",
    verifiedBenchmark: "benchmark verificado",
    verifiedBenchmarks: "benchmarks verificados",
    verifiedStamp: "Verificado",
    pcVersionAnnounced: "Versión de PC anunciada",
    noPcVersionAnnounced: "Sin versión de PC anunciada",
    consoleSinceChecked: "solo consola desde {date} · revisado {date}",
    furthestConfirmed: "Lo confirmado más lejos: Jugabilidad, no jugable",
  },
  dashboard: {
    title: "El tablero en cifras",
    trackedProjects: "Proyectos rastreados",
    trackedNote: "Filas públicas con un estado comprobable",
    playableProjects: "Proyectos jugables",
    playableNote: "Confirmados jugables o estables — ninguno por ahora",
    verifiedBenchmarks: "Benchmarks verificados",
    benchmarksNote: "Registros de FPS con evidencia primaria o independiente",
    updates30: "Actualizaciones, últimos 30 días",
    dataAsOf: "Datos al {date}",
    ladderTitle: "Dónde están los proyectos en la escalera",
    ladderEmpty: "Ningún proyecto rastreado ha confirmado todavía las etapas con línea discontinua.",
    projectsAtStage: "{count} proyectos en {stage}",
    offLadderOne: "{count} proyecto más no tiene un peldaño confirmado públicamente ({names}) — una retirada o un repositorio desaparecido no es una etapa.",
    offLadderOther: "{count} proyectos más no tienen un peldaño confirmado públicamente ({names}) — una retirada o un repositorio desaparecido no es una etapa.",
    allConfirmed: "Todos los proyectos rastreados tienen un peldaño confirmado públicamente.",
    leaderboardTitle: "Clasificación de proyectos",
    colProject: "Proyecto",
    colStage: "Etapa",
    colEvidence: "Evidencia",
    colLastVerified: "Última verificación",
    colReportedFps: "FPS reportados",
    notConfirmed: "Sin confirmar",
    details: "Detalles",
    leaderboardNote: "Ordenado por etapa confirmada, luego nivel de evidencia y luego fecha de verificación — nunca por el porcentaje del propio autor. Cada proyecto tiene su página con el historial completo de cambios.",
    recentChanges: "Cambios recientes",
    source: "Fuente",
    changesOnRecord: "{count} eventos revisados en el registro. El historial completo con fechas está en",
    theChangelog: "el registro de cambios",
    gpuTitle: "Registros de pruebas de GPU",
    colGpu: "GPU",
    colScene: "Escena",
    colResolution: "Resolución",
    colFps: "FPS",
    gpuNote: "Estas filas vienen de proyectos, escenas y máquinas distintas, así que son registros, no una clasificación. La comparación directa entre GPU solo ocurre en condiciones idénticas — mismo proyecto, escena, resolución y ajustes — según",
    theMethodology: "la metodología",
    gpuEmpty: "Aún no hay registros de benchmark atribuidos a GPU. Las cifras aparecen aquí solo cuando una fuente nombra el hardware.",
    methodTitle: "Cómo se hacen estas cifras",
    methodBody: "Una persona revisa las fuentes a diario; cada cifra lleva un nivel de evidencia y una fecha de comprobación. La recolección automática encuentra cambios, la IA redacta resúmenes y una persona aprueba todo lo que mueve el estado de un proyecto. El estado oficial ({status}) y el progreso comunitario siempre se reportan por separado.",
    pcAnnounced: "PC anunciado",
    noPcAnnounced: "sin versión de PC anunciada",
    readMethodology: "Lee la metodología completa",
  },
  directory: {
    ariaLabel: "Directorio de proyectos",
    filterStage: "Etapa de desarrollo",
    allStages: "Todas las etapas",
    filterEvidence: "Nivel de evidencia",
    allLevels: "Todos los niveles",
    filterStatus: "Estado del proyecto",
    allStatuses: "Todos los estados",
    sortLabel: "Ordenar por",
    sortStageEvidence: "Etapa confirmada",
    sortEvidence: "Nivel de evidencia",
    sortRecentlyVerified: "Verificados recientemente",
    countOf: "{shown} de {total} proyectos · datos al {date}",
    stageNotConfirmed: "Etapa sin confirmar",
    verifiedPrefix: "verificado {date}",
    noMatch: "Ningún proyecto coincide con estos filtros.",
    clearFilters: "Limpiar filtros",
    viewDetails: "Ver detalles →",
  },
  compare: {
    projectN: "Proyecto {n}",
    addAnother: "Añadir otro proyecto",
    remove: "Quitar",
    empty: "Ningún proyecto seleccionado.",
    pickTwo: "Elige al menos dos proyectos para comparar.",
    colField: "Campo",
    fieldStage: "Etapa",
    fieldEvidence: "Nivel de evidencia",
    fieldStatus: "Estado",
    fieldStars: "Estrellas del repo (última revisión)",
    fieldLastVerified: "Última verificación",
    fieldLastChange: "Último cambio registrado",
    fieldFps: "FPS registrados *",
    fieldPlayable: "Jugable",
    fpsNote: "* Los FPS provienen de máquinas, escenas y ajustes distintos — lee cada celda por separado; no son comparables entre columnas. Solo pueden ordenarse benchmarks con mismo proyecto, escena, resolución, ajustes y método (ver Metodología).",
    source: "Fuente",
  },
  eventLog: {
    filterType: "Tipo de evento",
    filterProject: "Proyecto",
    allTypes: "Todos los tipos",
    allProjects: "Todos los proyectos",
    eventsCount: "{shown} de {total} eventos",
    noMatch: "Ningún evento coincide con estos filtros.",
    clearFilters: "Limpiar filtros",
    copyEventLink: "Copiar enlace del evento",
    source: "Fuente",
    ariaLabel: "Registro de eventos",
  },
  copy: { copy: "Copiar enlace", copied: "Copiado", failed: "Error al copiar" },
  gpuDb: { colProject: "Proyecto", colScene: "Escena", colResolution: "Resolución", colEvidence: "Evidencia" },
  projectsPage: { colProject: "Proyecto", colState: "Estado", colFurthest: "Punto más lejano", colFps: "FPS registrados", colChecked: "Revisado", colEvidence: "Evidencia" },
};

const ru: NativeStrings = {
  evidence: { Verified: "Подтверждено", Reported: "Сообщено", Unconfirmed: "Не подтверждено" },
  evidenceLevels: {
    E1: "E1 · Первичные доказательства",
    E2: "E2 · Независимое воспроизведение",
    E3: "E3 · Заявление автора",
    E4: "E4 · Пересказ сообщества",
    E5: "E5 · Непроверенное заявление",
  },
  stages: { research: "Исследование", boot: "Запуск", menu: "Меню", gameplay: "Геймплей", playable: "Играбельно", stable: "Стабильно", unknown: "Нет данных" },
  projectStatus: { active: "Активен", inactive: "Неактивен", archived: "В архиве", "taken-down": "Удалён", unknown: "Неизвестно" },
  changeTypes: {
    stage_changed: "Смена этапа",
    evidence_upgrade: "Доказательства улучшены",
    new_benchmark: "Новый бенчмарк",
    taken_down: "Проект удалён",
    status_change: "Смена статуса",
    new_project: "Новый проект",
    data_correction: "Исправление данных",
    project_archived: "Проект в архиве",
    data_corrected: "Данные исправлены",
  },
  home: {
    officialStatus: "Официальный статус релиза",
    communityProgress: "Прогресс порта сообщества",
    projectsTracked: "проектов отслеживается",
    playable: "играбельно",
    verifiedBenchmark: "подтверждённый бенчмарк",
    verifiedBenchmarks: "подтверждённых бенчмарка",
    verifiedStamp: "Подтверждено",
    pcVersionAnnounced: "Версия для ПК анонсирована",
    noPcVersionAnnounced: "Версия для ПК не анонсирована",
    consoleSinceChecked: "только консоли с {date} · проверено {date}",
    furthestConfirmed: "Подтверждённый максимум: геймплей, неиграбельно",
  },
  dashboard: {
    title: "Доска в цифрах",
    trackedProjects: "Отслеживается проектов",
    trackedNote: "Публичные строки с проверяемым статусом",
    playableProjects: "Играбельных проектов",
    playableNote: "Подтверждено играбельных или стабильных — пока ноль",
    verifiedBenchmarks: "Подтверждённых бенчмарков",
    benchmarksNote: "Записи FPS с первичными или независимыми доказательствами",
    updates30: "Обновления за 30 дней",
    dataAsOf: "Данные на {date}",
    ladderTitle: "Где проекты стоят на лестнице",
    ladderEmpty: "Ни один отслеживаемый проект пока не подтвердил ступени, обведённые пунктиром.",
    projectsAtStage: "{count} проектов на этапе «{stage}»",
    offLadderOne: "Ещё {count} проект не имеет публично подтверждённой ступени ({names}) — удаление или исчезнувший репозиторий не являются этапом.",
    offLadderOther: "Ещё {count} проектов не имеют публично подтверждённой ступени ({names}) — удаление или исчезнувший репозиторий не являются этапом.",
    allConfirmed: "У всех отслеживаемых проектов есть публично подтверждённая ступень.",
    leaderboardTitle: "Рейтинг проектов",
    colProject: "Проект",
    colStage: "Этап",
    colEvidence: "Доказательства",
    colLastVerified: "Последняя проверка",
    colReportedFps: "Сообщенные FPS",
    notConfirmed: "Не подтверждено",
    details: "Подробнее",
    leaderboardNote: "Порядок: подтверждённый этап, затем уровень доказательств, затем дата проверки — никогда не процент от самого автора. У каждого проекта есть своя страница с полной историей изменений.",
    recentChanges: "Недавние изменения",
    source: "Источник",
    changesOnRecord: "Проверенных событий в журнале: {count}. Полный список с датами — в",
    theChangelog: "журнале изменений",
    gpuTitle: "Записи тестов GPU",
    colGpu: "GPU",
    colScene: "Сцена",
    colResolution: "Разрешение",
    colFps: "FPS",
    gpuNote: "Эти строки сняты на разных проектах, сценах и машинах, поэтому это записи, а не рейтинг. Прямое сравнение GPU возможно только в идентичных условиях — тот же проект, сцена, разрешение и настройки — согласно",
    theMethodology: "методологии",
    gpuEmpty: "Записей бенчмарков с привязкой к GPU пока нет. Цифры появляются здесь, только когда источник называет железо.",
    methodTitle: "Как делаются эти цифры",
    methodBody: "Источники проверяет человек ежедневно; у каждой цифры есть уровень доказательств и дата проверки. Автоматический сбор находит изменения, ИИ готовит черновики, а человек утверждает всё, что меняет статус проекта. Официальный статус ({status}) и прогресс сообщества всегда показываются отдельно.",
    pcAnnounced: "ПК-версия анонсирована",
    noPcAnnounced: "ПК-версия не анонсирована",
    readMethodology: "Читать полную методологию",
  },
  directory: {
    ariaLabel: "Каталог проектов",
    filterStage: "Этап разработки",
    allStages: "Все этапы",
    filterEvidence: "Уровень доказательств",
    allLevels: "Все уровни",
    filterStatus: "Статус проекта",
    allStatuses: "Все статусы",
    sortLabel: "Сортировка",
    sortStageEvidence: "Подтверждённый этап",
    sortEvidence: "Уровень доказательств",
    sortRecentlyVerified: "Недавно проверенные",
    countOf: "{shown} из {total} проектов · данные на {date}",
    stageNotConfirmed: "Этап не подтверждён",
    verifiedPrefix: "проверено {date}",
    noMatch: "Ни один проект не подходит под эти фильтры.",
    clearFilters: "Сбросить фильтры",
    viewDetails: "Подробнее →",
  },
  compare: {
    projectN: "Проект {n}",
    addAnother: "Добавить проект",
    remove: "Убрать",
    empty: "Проект не выбран.",
    pickTwo: "Выберите хотя бы два проекта для сравнения.",
    colField: "Поле",
    fieldStage: "Этап",
    fieldEvidence: "Уровень доказательств",
    fieldStatus: "Статус",
    fieldStars: "Звёзды репозитория (на момент проверки)",
    fieldLastVerified: "Последняя проверка",
    fieldLastChange: "Последнее записанное изменение",
    fieldFps: "Записанные FPS *",
    fieldPlayable: "Играбельно",
    fpsNote: "* FPS получены на разных машинах, сценах и настройках — читайте каждую ячейку отдельно; между колонками они несравнимы. Ранжировать можно только бенчмарки с одинаковыми проектом, сценой, разрешением, настройками и методом (см. Методологию).",
    source: "Источник",
  },
  eventLog: {
    filterType: "Тип события",
    filterProject: "Проект",
    allTypes: "Все типы",
    allProjects: "Все проекты",
    eventsCount: "{shown} из {total} событий",
    noMatch: "Ни одно событие не подходит под эти фильтры.",
    clearFilters: "Сбросить фильтры",
    copyEventLink: "Скопировать ссылку на событие",
    source: "Источник",
    ariaLabel: "Журнал событий",
  },
  copy: { copy: "Скопировать ссылку", copied: "Скопировано", failed: "Не удалось скопировать" },
  gpuDb: { colProject: "Проект", colScene: "Сцена", colResolution: "Разрешение", colEvidence: "Доказательства" },
  projectsPage: { colProject: "Проект", colState: "Статус", colFurthest: "Дальняя точка", colFps: "Записанные FPS", colChecked: "Проверено", colEvidence: "Доказательства" },
};

const zh: NativeStrings = {
  evidence: { Verified: "已验证", Reported: "有报道", Unconfirmed: "未确认" },
  evidenceLevels: {
    E1: "E1 · 一手证据",
    E2: "E2 · 可独立复现",
    E3: "E3 · 作者自述",
    E4: "E4 · 社区转述",
    E5: "E5 · 未核实说法",
  },
  stages: { research: "研究", boot: "启动", menu: "菜单", gameplay: "游戏画面", playable: "可玩", stable: "稳定", unknown: "暂无数据" },
  projectStatus: { active: "活跃", inactive: "不活跃", archived: "已归档", "taken-down": "已下架", unknown: "未知" },
  changeTypes: {
    stage_changed: "阶段变化",
    evidence_upgrade: "证据升级",
    new_benchmark: "新基准测试",
    taken_down: "项目下架",
    status_change: "状态变化",
    new_project: "新项目",
    data_correction: "数据更正",
    project_archived: "项目归档",
    data_corrected: "数据已更正",
  },
  home: {
    officialStatus: "官方发售状态",
    communityProgress: "社区移植进度",
    projectsTracked: "个追踪项目",
    playable: "个可玩",
    verifiedBenchmark: "条已验证基准测试",
    verifiedBenchmarks: "条已验证基准测试",
    verifiedStamp: "已验证",
    pcVersionAnnounced: "PC 版已公布",
    noPcVersionAnnounced: "PC 版尚未公布",
    consoleSinceChecked: "自 {date} 起仅主机平台 · 核查于 {date}",
    furthestConfirmed: "已确认最远距离：游戏画面，尚不可玩",
  },
  dashboard: {
    title: "看板数据一览",
    trackedProjects: "追踪项目",
    trackedNote: "有可查状态的公开条目",
    playableProjects: "可玩项目",
    playableNote: "已确认可玩或稳定——目前为零",
    verifiedBenchmarks: "已验证基准测试",
    benchmarksNote: "具有一手或独立证据的 FPS 记录",
    updates30: "近 30 天更新",
    dataAsOf: "数据截至 {date}",
    ladderTitle: "项目所处阶段分布",
    ladderEmpty: "尚无项目确认虚线标出的阶段。",
    projectsAtStage: "{count} 个项目处于「{stage}」",
    offLadderOne: "另有 {count} 个项目没有公开确认的阶段（{names}）——下架或仓库消失并不等于阶段。",
    offLadderOther: "另有 {count} 个项目没有公开确认的阶段（{names}）——下架或仓库消失并不等于阶段。",
    allConfirmed: "所有追踪项目都有公开确认的阶段。",
    leaderboardTitle: "项目排行榜",
    colProject: "项目",
    colStage: "阶段",
    colEvidence: "证据",
    colLastVerified: "最近核实",
    colReportedFps: "报告的 FPS",
    notConfirmed: "未确认",
    details: "详情",
    leaderboardNote: "排序依据：已确认阶段 → 证据等级 → 核实日期——绝不采用作者自报的百分比。每个项目都有独立页面保存完整变更历史。",
    recentChanges: "最近变化",
    source: "来源",
    changesOnRecord: "共 {count} 条经人工审核的事件记录。完整带日期的日志见",
    theChangelog: "更新日志",
    gpuTitle: "GPU 测试记录",
    colGpu: "GPU",
    colScene: "场景",
    colResolution: "分辨率",
    colFps: "FPS",
    gpuNote: "这些记录来自不同项目、场景和机器，因此只是记录而非排名。只有在相同条件下——同一项目、场景、分辨率和画质设置——才能直接比较 GPU，详见",
    theMethodology: "方法论",
    gpuEmpty: "暂无标明 GPU 的基准测试记录。只有当来源写明硬件配置时，数据才会出现在这里。",
    methodTitle: "这些数字是如何得出的",
    methodBody: "来源由人工每日核查；每个数字都带有证据等级和核查日期。自动采集负责发现变化，AI 起草摘要，任何影响项目状态的结论都由人工确认后发布。官方状态（{status}）与社区进度始终分开呈现。",
    pcAnnounced: "PC 版已公布",
    noPcAnnounced: "PC 版尚未公布",
    readMethodology: "阅读完整方法论",
  },
  directory: {
    ariaLabel: "项目目录",
    filterStage: "开发阶段",
    allStages: "全部阶段",
    filterEvidence: "证据等级",
    allLevels: "全部等级",
    filterStatus: "项目状态",
    allStatuses: "全部状态",
    sortLabel: "排序",
    sortStageEvidence: "按确认阶段",
    sortEvidence: "按证据等级",
    sortRecentlyVerified: "按最近核实",
    countOf: "{shown} / {total} 个项目 · 数据截至 {date}",
    stageNotConfirmed: "阶段未确认",
    verifiedPrefix: "核实于 {date}",
    noMatch: "没有符合这些条件的项目。",
    clearFilters: "清除筛选",
    viewDetails: "查看详情 →",
  },
  compare: {
    projectN: "项目 {n}",
    addAnother: "再添加一个项目",
    remove: "移除",
    empty: "未选择项目。",
    pickTwo: "请至少选择两个项目进行对比。",
    colField: "字段",
    fieldStage: "阶段",
    fieldEvidence: "证据等级",
    fieldStatus: "状态",
    fieldStars: "仓库星标（最近核查时）",
    fieldLastVerified: "最近核实",
    fieldLastChange: "最近记录的变化",
    fieldFps: "记录的 FPS *",
    fieldPlayable: "可玩",
    fpsNote: "* FPS 来自不同机器、场景和画质设置——请逐格单独解读，各列之间不可比较。只有项目、场景、分辨率、设置和方法完全相同的基准测试才能排名（见方法论）。",
    source: "来源",
  },
  eventLog: {
    filterType: "事件类型",
    filterProject: "项目",
    allTypes: "全部类型",
    allProjects: "全部项目",
    eventsCount: "{shown} / {total} 条事件",
    noMatch: "没有符合这些条件的事件。",
    clearFilters: "清除筛选",
    copyEventLink: "复制事件链接",
    source: "来源",
    ariaLabel: "事件日志",
  },
  copy: { copy: "复制链接", copied: "已复制", failed: "复制失败" },
  gpuDb: { colProject: "项目", colScene: "场景", colResolution: "分辨率", colEvidence: "证据" },
  projectsPage: { colProject: "项目", colState: "状态", colFurthest: "最远距离", colFps: "记录的 FPS", colChecked: "核查日期", colEvidence: "证据" },
};

const ja: NativeStrings = {
  evidence: { Verified: "検証済み", Reported: "報告あり", Unconfirmed: "未確認" },
  evidenceLevels: {
    E1: "E1 · 一次資料",
    E2: "E2 · 独立検証可能",
    E3: "E3 · 作者の主張",
    E4: "E4 · コミュニティの伝聞",
    E5: "E5 · 未検証の主張",
  },
  stages: { research: "調査", boot: "起動", menu: "メニュー", gameplay: "ゲーム画面", playable: "プレイ可能", stable: "安定", unknown: "データなし" },
  projectStatus: { active: "活動中", inactive: "非活動", archived: "アーカイブ済み", "taken-down": "公開停止", unknown: "不明" },
  changeTypes: {
    stage_changed: "ステージ変化",
    evidence_upgrade: "証拠の格上げ",
    new_benchmark: "新ベンチマーク",
    taken_down: "プロジェクト削除",
    status_change: "ステータス変更",
    new_project: "新プロジェクト",
    data_correction: "データ訂正",
    project_archived: "プロジェクト・アーカイブ",
    data_corrected: "データ訂正済み",
  },
  home: {
    officialStatus: "公式リリース状況",
    communityProgress: "コミュニティ移植の進捗",
    projectsTracked: "件の追跡プロジェクト",
    playable: "件がプレイ可能",
    verifiedBenchmark: "件の検証済みベンチマーク",
    verifiedBenchmarks: "件の検証済みベンチマーク",
    verifiedStamp: "検証済み",
    pcVersionAnnounced: "PC版が正式発表",
    noPcVersionAnnounced: "PC版はまだ発表されていない",
    consoleSinceChecked: "{date} 以降コンソール専用 · {date} 時点で確認",
    furthestConfirmed: "確認された最遠：ゲーム画面、まだプレイ不可",
  },
  dashboard: {
    title: "ボードデータ一覧",
    trackedProjects: "追跡プロジェクト",
    trackedNote: "公開状況を確認できる項目",
    playableProjects: "プレイ可能なプロジェクト",
    playableNote: "プレイ可能または安定と確認済み——現時点でゼロ",
    verifiedBenchmarks: "検証済みベンチマーク",
    benchmarksNote: "一次または独立した証拠のあるFPS記録",
    updates30: "直近30日間の更新",
    dataAsOf: "データは {date} 時点",
    ladderTitle: "プロジェクトのステージ分布",
    ladderEmpty: "点線のステージに到達したと確認されたプロジェクトはまだありません。",
    projectsAtStage: "「{stage}」のプロジェクト {count} 件",
    offLadderOne: "その他 {count} 件は公開確認されたステージがありません（{names}）——削除やリポジトリ消滅はステージではありません。",
    offLadderOther: "その他 {count} 件は公開確認されたステージがありません（{names}）——削除やリポジトリ消滅はステージではありません。",
    allConfirmed: "追跡中の全プロジェクトに公開確認済みのステージがあります。",
    leaderboardTitle: "プロジェクト・ランキング",
    colProject: "プロジェクト",
    colStage: "ステージ",
    colEvidence: "証拠",
    colLastVerified: "最終確認",
    colReportedFps: "報告FPS",
    notConfirmed: "未確認",
    details: "詳細",
    leaderboardNote: "並び順：確認済みステージ → 証拠レベル → 確認日——作者の自己申告パーセンテージは使いません。各プロジェクトには全変更履歴を保存した個別ページがあります。",
    recentChanges: "最近の変更",
    source: "出典",
    changesOnRecord: "人手で確認したイベント記録は計 {count} 件。日付付きの完全なログは",
    theChangelog: "更新履歴",
    gpuTitle: "GPU測定記録",
    colGpu: "GPU",
    colScene: "シーン",
    colResolution: "解像度",
    colFps: "FPS",
    gpuNote: "これらの記録はプロジェクト・シーン・マシンが異なるため、記録であってランキングではありません。同一条件——同一プロジェクト・シーン・解像度・画質設定——でのみGPUを直接比較できます。詳細は",
    theMethodology: "方法論",
    gpuEmpty: "GPUが明記されたベンチマーク記録はまだありません。出典がハード構成を明記した場合にのみここに載ります。",
    methodTitle: "この数字の算出方法",
    methodBody: "出典は毎日人手で確認します。各数字には証拠レベルと確認日が付きます。自動収集が変化を検出し、AIが要約を起草し、プロジェクトの状態に影響する結論はすべて人間が確認してから公開します。公式状況（{status}）とコミュニティの進捗は常に分けて表示します。",
    pcAnnounced: "PC版が正式発表",
    noPcAnnounced: "PC版はまだ発表されていない",
    readMethodology: "方法論の全文を読む",
  },
  directory: {
    ariaLabel: "プロジェクト一覧",
    filterStage: "開発ステージ",
    allStages: "すべてのステージ",
    filterEvidence: "証拠レベル",
    allLevels: "すべてのレベル",
    filterStatus: "プロジェクト状態",
    allStatuses: "すべての状態",
    sortLabel: "並べ替え",
    sortStageEvidence: "確認済みステージ順",
    sortEvidence: "証拠レベル順",
    sortRecentlyVerified: "最近の確認順",
    countOf: "{shown} / {total} 件 · データは {date} 時点",
    stageNotConfirmed: "ステージ未確認",
    verifiedPrefix: "{date} に確認",
    noMatch: "条件に合うプロジェクトはありません。",
    clearFilters: "絞り込みを解除",
    viewDetails: "詳細を見る →",
  },
  compare: {
    projectN: "プロジェクト {n}",
    addAnother: "プロジェクトをもう1件追加",
    remove: "削除",
    empty: "プロジェクトが選択されていません。",
    pickTwo: "比較するには2件以上選んでください。",
    colField: "項目",
    fieldStage: "ステージ",
    fieldEvidence: "証拠レベル",
    fieldStatus: "状態",
    fieldStars: "リポジトリスター（最終確認時点）",
    fieldLastVerified: "最終確認",
    fieldLastChange: "直近に記録された変化",
    fieldFps: "記録されたFPS *",
    fieldPlayable: "プレイ可否",
    fpsNote: "* FPSはマシン・シーン・画質設定が異なります——各セルを個別に読み、列同士は比較できません。プロジェクト・シーン・解像度・設定・方法がすべて同じベンチマークのみランキング可能です（方法論を参照）。",
    source: "出典",
  },
  eventLog: {
    filterType: "イベント種別",
    filterProject: "プロジェクト",
    allTypes: "すべての種別",
    allProjects: "すべてのプロジェクト",
    eventsCount: "{shown} / {total} 件のイベント",
    noMatch: "条件に合うイベントはありません。",
    clearFilters: "絞り込みを解除",
    copyEventLink: "イベントのリンクをコピー",
    source: "出典",
    ariaLabel: "イベントログ",
  },
  copy: { copy: "リンクをコピー", copied: "コピーしました", failed: "コピーできませんでした" },
  gpuDb: { colProject: "プロジェクト", colScene: "シーン", colResolution: "解像度", colEvidence: "証拠" },
  projectsPage: { colProject: "プロジェクト", colState: "状態", colFurthest: "最遠ポイント", colFps: "記録されたFPS", colChecked: "確認日", colEvidence: "証拠" },
};

const de: NativeStrings = {
  evidence: { Verified: "Verifiziert", Reported: "Gemeldet", Unconfirmed: "Unbestätigt" },
  evidenceLevels: {
    E1: "E1 · Primärbeleg",
    E2: "E2 · Unabhängig reproduzierbar",
    E3: "E3 · Angabe des Autors",
    E4: "E4 · Community-Weitergabe",
    E5: "E5 · Ungeprüfte Behauptung",
  },
  stages: { research: "Recherche", boot: "Start", menu: "Menü", gameplay: "Gameplay", playable: "Spielbar", stable: "Stabil", unknown: "Keine Daten" },
  projectStatus: { active: "Aktiv", inactive: "Inaktiv", archived: "Archiviert", "taken-down": "Entfernt", unknown: "Unbekannt" },
  changeTypes: {
    stage_changed: "Phase geändert",
    evidence_upgrade: "Belege verbessert",
    new_benchmark: "Neuer Benchmark",
    taken_down: "Projekt entfernt",
    status_change: "Status geändert",
    new_project: "Neues Projekt",
    data_correction: "Datenkorrektur",
    project_archived: "Projekt archiviert",
    data_corrected: "Daten korrigiert",
  },
  home: {
    officialStatus: "Offizieller Release-Status",
    communityProgress: "Fortschritt des Community-Ports",
    projectsTracked: "Projekte im Tracking",
    playable: "spielbar",
    verifiedBenchmark: "verifizierter Benchmark",
    verifiedBenchmarks: "verifizierte Benchmarks",
    verifiedStamp: "Verifiziert",
    pcVersionAnnounced: "PC-Version angekündigt",
    noPcVersionAnnounced: "Keine PC-Version angekündigt",
    consoleSinceChecked: "nur Konsole seit {date} · geprüft {date}",
    furthestConfirmed: "Bestätigtes Maximum: Gameplay, nicht spielbar",
  },
  dashboard: {
    title: "Das Board in Zahlen",
    trackedProjects: "Erfasste Projekte",
    trackedNote: "Öffentliche Einträge mit prüfbarem Status",
    playableProjects: "Spielbare Projekte",
    playableNote: "Bestätigt spielbar oder stabil — bisher keines",
    verifiedBenchmarks: "Verifizierte Benchmarks",
    benchmarksNote: "FPS-Aufzeichnungen mit Primär- oder unabhängigen Belegen",
    updates30: "Updates, letzte 30 Tage",
    dataAsOf: "Datenstand {date}",
    ladderTitle: "Wo die Projekte auf der Leiter stehen",
    ladderEmpty: "Kein verfolgtes Projekt hat die gestrichelt markierten Stufen bisher bestätigt.",
    projectsAtStage: "{count} Projekte bei «{stage}»",
    offLadderOne: "{count} weiteres Projekt hat keine öffentlich bestätigte Stufe ({names}) — eine Entfernung oder ein verschwundenes Repository ist keine Phase.",
    offLadderOther: "{count} weitere Projekte haben keine öffentlich bestätigte Stufe ({names}) — eine Entfernung oder ein verschwundenes Repository ist keine Phase.",
    allConfirmed: "Jedes erfasste Projekt hat eine öffentlich bestätigte Stufe.",
    leaderboardTitle: "Projekt-Rangliste",
    colProject: "Projekt",
    colStage: "Phase",
    colEvidence: "Belege",
    colLastVerified: "Zuletzt geprüft",
    colReportedFps: "Gemeldete FPS",
    notConfirmed: "Nicht bestätigt",
    details: "Details",
    leaderboardNote: "Sortiert nach bestätigter Phase, dann Belegstufe, dann Prüfdatum — niemals nach der Prozentangabe des Autors. Jedes Projekt hat eine eigene Seite mit der vollständigen Änderungshistorie.",
    recentChanges: "Letzte Änderungen",
    source: "Quelle",
    changesOnRecord: "{count} geprüfte Ereignisse im Protokoll. Das vollständige datierte Log liegt im",
    theChangelog: "Änderungsprotokoll",
    gpuTitle: "GPU-Testaufzeichnungen",
    colGpu: "GPU",
    colScene: "Szene",
    colResolution: "Auflösung",
    colFps: "FPS",
    gpuNote: "Diese Zeilen stammen aus unterschiedlichen Projekten, Szenen und Maschinen — sie sind Aufzeichnungen, kein Ranking. Ein direkter GPU-Vergleich ist nur unter identischen Bedingungen möglich — gleiches Projekt, Szene, Auflösung und Einstellungen — gemäß",
    theMethodology: "der Methodik",
    gpuEmpty: "Noch keine GPU-zugeordneten Benchmark-Aufzeichnungen. Zahlen erscheinen hier nur, wenn eine Quelle die Hardware benennt.",
    methodTitle: "Wie diese Zahlen entstehen",
    methodBody: "Quellen prüft täglich ein Mensch; jede Zahl trägt eine Belegstufe und ein Prüfdatum. Automatische Sammlung findet Änderungen, KI entwirft Zusammenfassungen, und ein Mensch genehmigt alles, was den Status eines Projekts verändert. Offizieller Status ({status}) und Community-Fortschritt werden immer getrennt ausgewiesen.",
    pcAnnounced: "PC-Version angekündigt",
    noPcAnnounced: "keine PC-Version angekündigt",
    readMethodology: "Die vollständige Methodik lesen",
  },
  directory: {
    ariaLabel: "Projektverzeichnis",
    filterStage: "Entwicklungsphase",
    allStages: "Alle Phasen",
    filterEvidence: "Belegstufe",
    allLevels: "Alle Stufen",
    filterStatus: "Projektstatus",
    allStatuses: "Alle Status",
    sortLabel: "Sortieren",
    sortStageEvidence: "Bestätigte Phase",
    sortEvidence: "Belegstufe",
    sortRecentlyVerified: "Zuletzt geprüft",
    countOf: "{shown} von {total} Projekten · Datenstand {date}",
    stageNotConfirmed: "Phase nicht bestätigt",
    verifiedPrefix: "geprüft {date}",
    noMatch: "Keine Projekte passen zu diesen Filtern.",
    clearFilters: "Filter zurücksetzen",
    viewDetails: "Details ansehen →",
  },
  compare: {
    projectN: "Projekt {n}",
    addAnother: "Weiteres Projekt hinzufügen",
    remove: "Entfernen",
    empty: "Kein Projekt ausgewählt.",
    pickTwo: "Wähle mindestens zwei Projekte zum Vergleichen.",
    colField: "Feld",
    fieldStage: "Phase",
    fieldEvidence: "Belegstufe",
    fieldStatus: "Status",
    fieldStars: "Repo-Sterne (bei letzter Prüfung)",
    fieldLastVerified: "Zuletzt geprüft",
    fieldLastChange: "Letzte erfasste Änderung",
    fieldFps: "Erfasste FPS *",
    fieldPlayable: "Spielbar",
    fpsNote: "* FPS stammen von unterschiedlichen Maschinen, Szenen und Einstellungen — jede Zelle einzeln lesen; sie sind zwischen den Spalten nicht vergleichbar. Nur Benchmarks mit gleichem Projekt, Szene, Auflösung, Einstellungen und Methode dürfen gereiht werden (siehe Methodik).",
    source: "Quelle",
  },
  eventLog: {
    filterType: "Ereignistyp",
    filterProject: "Projekt",
    allTypes: "Alle Typen",
    allProjects: "Alle Projekte",
    eventsCount: "{shown} von {total} Ereignissen",
    noMatch: "Keine Ereignisse passen zu diesen Filtern.",
    clearFilters: "Filter zurücksetzen",
    copyEventLink: "Ereignislink kopieren",
    source: "Quelle",
    ariaLabel: "Ereignisprotokoll",
  },
  copy: { copy: "Link kopieren", copied: "Kopiert", failed: "Kopieren fehlgeschlagen" },
  gpuDb: { colProject: "Projekt", colScene: "Szene", colResolution: "Auflösung", colEvidence: "Belege" },
  projectsPage: { colProject: "Projekt", colState: "Status", colFurthest: "Weitester Punkt", colFps: "Erfasste FPS", colChecked: "Geprüft", colEvidence: "Belege" },
};

const dictionaries: Record<string, NativeStrings> = { en, es, ru, zh, de, ja };

/** Component strings for a locale (or its base language); English default. */
export function ns(locale?: SiteLocale | string | null): NativeStrings {
  const code = (typeof locale === "string" ? locale : locale?.code ?? "en").trim().toLowerCase();
  return dictionaries[code] ?? dictionaries[code.split("-")[0]] ?? en;
}

/** Display label for a data value (stage, evidence, status, change type). */
export function displayLabel(map: Record<string, string>, value: string | null | undefined): string {
  if (!value) return map.unknown ?? map.Unknown ?? "—";
  return map[value] ?? value;
}
