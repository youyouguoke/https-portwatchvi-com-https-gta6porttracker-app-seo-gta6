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

const dictionaries: Record<string, NativeStrings> = { en, es, ru };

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
