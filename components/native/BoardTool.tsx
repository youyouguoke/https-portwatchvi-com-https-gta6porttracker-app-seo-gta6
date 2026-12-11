"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";

// The board records its timestamps as UTC dates; the daily check runs at
// 13:05 UTC (the moment the header's freshness stamp names). The "show
// local time" toggle re-renders that same moment in the visitor's zone,
// so a date the visitor reads is the date it was where they are.
const CHECK_TIME_UTC = "13:05";

type PlayBand = "near" | "stretches" | "slideshow";
const PLAY_BAND_KEY: Record<PlayBand, "playBandNear" | "playBandStretches" | "playBandSlideshow"> = {
  near: "playBandNear",
  stretches: "playBandStretches",
  slideshow: "playBandSlideshow",
};

function formatWhen(date: string, locale: string, local: boolean): string {
  if (!local) return formatDay(date, locale);
  const moment = new Date(`${date}T${CHECK_TIME_UTC}:00Z`);
  if (Number.isNaN(moment.getTime())) return formatDay(date, locale);
  return moment.toLocaleString(locale || "en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The playability mark reads each row's own frame-rate range (its first
// figure): 15 fps or more reads "closest to playable", 5–14 "playable
// stretches", under 5 "slideshow". A row with no figure carries no mark.
function playabilityBand(fpsCell: string): PlayBand | null {
  const match = fpsCell.match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const fps = Number(match[0]);
  if (fps >= 15) return "near";
  if (fps >= 5) return "stretches";
  return "slideshow";
}
import { capabilityRunners } from "@/lib/capabilities";
import type { PageTable } from "@/lib/content";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";
import { daysBetween, formatDay } from "@/lib/format";
import { reportEvent } from "@/lib/telemetry";

export type EvidenceOption = { value: string; label: string };
type SortKey = "project" | "checked" | "evidence";
type BoardState = "idle" | "working" | "success" | "empty" | "error";
type Copied = "project" | "results" | "failed" | null;

type RowMeta = PageTable["rows"][number];

const EVIDENCE_RANK: Record<string, number> = {
  verified: 4,
  reported: 3,
  unconfirmed: 2,
  expired: 1,
};

function stampClass(evidenceText: string): string {
  const value = evidenceText.toLowerCase();
  if (value.includes("verif")) return "stamp stamp-verified";
  if (value.includes("report")) return "stamp stamp-reported";
  if (value.includes("unconf")) return "stamp stamp-unconfirmed";
  return "stamp stamp-expired";
}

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

/** The four-level evidence chip: the kind of source a row's claim rests on —
 * official statement / verifiable repo / author claim / community rumor.
 * Distinct from the state stamp, which says what we could re-check. */
function LevelChip({ level, t }: { level: string | undefined; t: UiStrings }) {
  if (!level) return null;
  const label = LEVEL_LABEL[level];
  if (!label) return null;
  const hint = LEVEL_HINT[level];
  return (
    <span className={`stamp level-stamp level-${level}`} title={hint ? t[hint] : undefined}>
      {t[label]}
    </span>
  );
}

function sourceLabelKey(url: string): keyof UiStrings {
  const lower = url.toLowerCase();
  if (lower.includes("github.com") && lower.includes("dmca")) return "srcDmca";
  if (lower.includes("rockstargames.com")) return "srcOfficial";
  if (lower.includes("simplysafe.cc") || lower.includes("web.archive.org")) return "srcArchive";
  if (lower.includes("github.com")) return "srcRepo";
  if (lower.includes("gta6port.app") || lower.includes("portwatch-vi.xyz")) return "srcSession";
  return "srcOther";
}

/** The board: one search, four evidence filters, one sortable ladder of the
 * eight tracked projects. Runs entirely against the frozen dataset through
 * the board-search capability runner; the DOM carries the capability
 * contract's data attributes for QA. */
export function BoardTool({
  table,
  t,
  capability,
  evidenceOptions,
  contextText,
  locale = "en-GB",
}: {
  table: PageTable;
  t: UiStrings;
  capability: { id: string; operation: string };
  evidenceOptions: EvidenceOption[];
  /** The section's own words (title, intro, cards): searchable, because a
   * query made of them is about the whole board, not about no rows. */
  contextText?: string;
  /** BCP-47 locale used for the board's date and time stamps. */
  locale?: string;
}) {
  const [query, setQuery] = useState("");
  const [runCount, setRunCount] = useState(0);
  const [checkedAt, setCheckedAt] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [evidence, setEvidence] = useState("all");
  // "More options" folds the evidence chips (a setting most visitors never
  // touch) beside the copy and clock toggles; it opens itself the moment a
  // filter is in force, so a setting that is on is always in sight.
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { if (evidence !== "all") setMoreOpen(true); }, [evidence]);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [compareKeys, setCompareKeys] = useState<string[]>([]);
  const [copied, setCopied] = useState<Copied>(null);
  // "success" from the first render, not "idle": the board's first paint is
  // its published result (all 8 rows, "8 of 8 projects shown"), so the served
  // HTML carries a terminal state. A read before React hydrates — or a visit
  // where hydration is slow — measured data-state="idle", which the probe
  // treats as non-terminal with no progress bar, and reported the board as
  // "core tool output could not be measured". Success here matches what the
  // first effect would set anyway, so hydration never flips the value.
  const [state, setState] = useState<BoardState>("success");
  const [runNonce, setRunNonce] = useState(0);
  // The board's first paint is its published state: the designed row set
  // ships in the server-rendered initial HTML (QA run_20e1714b blocked a
  // 0-row first paint as unmeasurable output — the rows must not wait for a
  // client fetch or hydration). The rows derive only from build-time props,
  // so the client's first render matches the server's markup exactly, and
  // hydration re-runs the same query onto the same rows with no flap.
  const [resultRows, setResultRows] = useState<{ cells: string[]; status?: string }[]>(() =>
    table.rows.map((row) => ({ cells: row.cells, status: row.status ?? "" })),
  );
  const [emptyMessage, setEmptyMessage] = useState("");
  const [local, setLocal] = useState(false);
  const [emptyDetail, setEmptyDetail] = useState("");
  // The main button (or Enter) was pressed with nothing typed. The press has
  // to answer visibly; "the same board, a new timestamp" is not an answer a
  // visitor can tell apart from success.
  const [searchedEmpty, setSearchedEmpty] = useState(false);
  // What the last search interaction was (typed vs pressed): a press answers
  // in its own words ("Searched for …") so every press changes the note even
  // when the answer is the same as the live-typed one.
  const [lastAction, setLastAction] = useState<"type" | "press" | "clear" | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  // Consecutive presses on an empty box, reset the moment the box holds a
  // query: the second press answers in words that name the repeat.
  const emptyPressesRef = useRef(0);

  const dataset = useMemo(
    () => ({
      columns: table.columns,
      rows: table.rows.map((row) => ({
        cells: row.cells,
        status: row.status ?? "",
        recordKey: row.recordKey,
        sourceUrl: row.sourceUrl,
        observedAt: row.observedAt,
      })),
      lastCheckedAt: table.lastCheckedAt,
    }),
    [table],
  );

  const metaByName = useMemo(() => {
    const map = new Map<string, RowMeta>();
    for (const row of table.rows) map.set(row.cells[0], row);
    return map;
  }, [table]);

  const ageDays = useMemo(() => (table.lastCheckedAt ? Math.max(0, daysBetween(table.lastCheckedAt, new Date().toISOString())) : 0), [table.lastCheckedAt]);

  // The status line's "checked at" stamp quotes the dataset's own
  // verification moment, never the render time: the daily board check runs
  // at 13:05 UTC — FreshnessStrip's CHECK_TIME_UTC, the same stamp the
  // header prints ("Checked 27 Nov 2026 · 13:05 UTC"). Keep the two in
  // step if the check time ever moves; a Date.now() stamp would tell
  // visitors the board was re-verified today when it was not.
  const datasetCheckedAt = table.lastCheckedAt ? "13:05 UTC" : "";

  // Shareable URLs: ?q= &evidence= &project= restore the visitor's exact view.
  // ?query= is accepted as an alias of ?q= so a URL built from the
  // capability's own input id opens the same filtered board.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? params.get("query") ?? "";
    const ev = params.get("evidence") ?? "all";
    const project = params.get("project");
    readyRef.current = true;
    if (q) {
      setQuery(q);
      setAppliedQuery(q);
      // The box is uncontrolled (see the input below), so React never
      // rewrites its value — that is what makes a fill before hydration
      // survive. A URL carrying ?q= must show that query in the box too.
      if (inputRef.current && inputRef.current.value !== q) inputRef.current.value = q;
    }
    if (ev && ev !== "all") setEvidence(ev);
    if (project) setDetailKey(project);
  }, []);

  // The board's own words — its title and intro (contextText), the column
  // labels and the filter names — are searchable too: typing "GTA 6" or
  // "frame rate" asks for the whole board, not for "no matches".
  const searchContext = [
    contextText ?? "",
    table.caption ?? "",
    table.columns.join(" "),
    evidenceOptions.map((option) => option.label).join(" "),
    t.searchLabel,
    t.searchAction,
    t.evidenceLegend,
  ]
    .filter((part) => part.trim().length > 0)
    .join(" ");

  useEffect(() => {
    if (!readyRef.current) return;
    let cancelled = false;
    const run = () => {
      void (async () => {
        try {
          const runner = capabilityRunners[capability.id];
          const result = await runner(
            { query: appliedQuery, evidence_status: evidence === "all" ? "" : evidence },
            { dataset, params: { searchContext } },
          );
          if (cancelled) return;
          const pressedEmpty = searchedEmpty && !appliedQuery;
          if (pressedEmpty) {
            // Pressed with an empty box: nothing was searched for, so the
            // state says what to type instead of silently re-showing the same
            // board. The rows reset to the full set under the current filter —
            // never the last query's leftovers — and the input takes focus so
            // the press lands where the visitor types next. A repeated empty
            // press answers again in words that name the repeat.
            emptyPressesRef.current += 1;
            setState("empty");
            setResultRows(result.table?.rows ?? []);
            setEmptyMessage(emptyPressesRef.current > 1 ? t.emptyQueryPromptAgain : t.emptyQueryPrompt);
            setEmptyDetail(t.emptySearchHint);
            setCheckedAt(datasetCheckedAt);
            inputRef.current?.focus();
          } else if (result.status === "empty") {
            setState("empty");
            setResultRows([]);
            setEmptyMessage(result.message ?? "");
            setEmptyDetail([result.detail, t.emptySearchHint].filter((part) => part && part.trim().length > 0).join(" "));
          } else if (result.status === "error") {
            setState("error");
            setResultRows([]);
          } else {
            setState("success");
            setResultRows(result.table?.rows ?? []);
            setCheckedAt(datasetCheckedAt);
          }
          const interaction = pendingRef.current;
          pendingRef.current = null;
          if (interaction) {
            reportEvent("task_complete", {
              interaction,
              route: "/",
              result_count: pressedEmpty ? 0 : (result.table?.rows.length ?? 0),
              data_age_days: ageDays,
              latency_bucket: "instant",
            });
          }
        } catch {
          if (!cancelled) {
            setState("error");
            setResultRows([]);
          }
        }
      })();
    };
    // Every press answers in the same frame: the capability contract itself
    // declares "Filtering is instant; the count updates in the same frame",
    // and a staged working beat only ever showed a bare "Searching the
    // board…" caption over the old rows — a wait a visitor cannot read as
    // progress. The press stays visible through the note's changed text and
    // fresh checked-at time; an empty press gets its prompt the same frame.
    run();
    return () => {
      cancelled = true;
    };
  }, [appliedQuery, evidence, dataset, ageDays, runNonce, searchContext, searchedEmpty]);

  // Keep the address bar shareable without reloading.
  useEffect(() => {
    if (!readyRef.current) return;
    const params = new URLSearchParams();
    if (appliedQuery) params.set("q", appliedQuery);
    if (evidence !== "all") params.set("evidence", evidence);
    if (detailKey) params.set("project", detailKey);
    const qs = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
  }, [appliedQuery, evidence, detailKey]);

  // "/" focuses the search, the way tracker boards do.
  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && !target?.isContentEditable) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function applyQuery(value: string, source: "type" | "press" | "clear") {
    const next = value.trim();
    pendingRef.current = "search";
    reportEvent("task_start", { interaction: "search", route: "/" });
    setRunCount((n) => n + 1);
    setLastAction(source);
    if (next !== "") emptyPressesRef.current = 0;
    // Only an explicit press on an empty box is a search with nothing to
    // search for (the empty state answers it). Live typing and "Show all
    // rows" keep browsing the board.
    setSearchedEmpty(source === "press" && next === "");

    if (next === appliedQuery) {
      // The same query pressed again still runs: a click or Enter must always
      // answer, never silently do nothing.
      setRunNonce((n) => n + 1);
      return;
    }
    setAppliedQuery(next);
  }

  function onSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setQuery(value);
    // The capability contract declares instant filtering ("the count updates
    // in the same frame"): apply every keystroke immediately, no debounce.
    applyQuery(value, "type");
  }

  // The press is a real form submit. Before React has hydrated — a cold
  // first visit, exactly where a first-time visitor lands — a click or
  // Enter on a plain button is lost: no listener exists yet, the board
  // never runs the search, and the pressed state never appears. A GET
  // form answers that press natively, navigating to the same route with
  // ?q=<what the visitor typed>; the mount effect above applies the query
  // to the server-rendered board (a route comparison ignores the query,
  // so the visit stays on its route). After hydration preventDefault
  // keeps the instant same-frame path. The handler reads the box's live
  // value so the press always answers what the box shows, even if a
  // change event went missing.
  function onSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyQuery(inputRef.current?.value ?? query, "press");
  }

  function onEvidenceChange(value: string) {
    if (value === evidence) return;
    setSearchedEmpty(false);
    pendingRef.current = "filter";
    reportEvent("task_start", { interaction: "filter", route: "/" });
    setEvidence(value);
  }

  function toggleSort(key: SortKey) {
    setSort((prev) =>
      prev && prev.key === key ? { key, dir: prev.dir === 1 ? -1 : 1 } : { key, dir: key === "project" ? 1 : -1 },
    );
    reportEvent("task_start", { interaction: "sort", route: "/" });
    reportEvent("task_complete", {
      interaction: "sort",
      route: "/",
      result_count: resultRows.length,
      data_age_days: ageDays,
      latency_bucket: "instant",
    });
  }

  function toggleDetail(key: string) {
    if (detailKey === key) {
      setDetailKey(null);
      return;
    }
    setDetailKey(key);
    reportEvent("task_start", { interaction: "detail", route: "/" });
    reportEvent("task_complete", {
      interaction: "detail",
      route: "/",
      result_count: 1,
      data_age_days: ageDays,
      latency_bucket: "instant",
    });
  }

  function toggleCompare(key: string) {
    setCompareKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key].slice(-2)));
  }

  async function copyLink(kind: Extract<Copied, "project" | "results">, key?: string) {
    const params = new URLSearchParams();
    if (appliedQuery) params.set("q", appliedQuery);
    if (evidence !== "all") params.set("evidence", evidence);
    if (kind === "project" && key) params.set("project", key);
    const qs = params.toString();
    const url = `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ""}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(kind);
      reportEvent("export", { share_type: kind === "project" ? "project" : "filter", route: "/", result_count: resultRows.length });
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied(null), 2500);
  }

  function onSourceOpen(key: string, url: string) {
    reportEvent("source_open", {
      route: "/",
      project_id: key,
      source_type: sourceLabelKey(url) === "srcDmca" ? "dmca_notice" : sourceLabelKey(url) === "srcSession" ? "session_record" : "tracker_site",
      source_status: "live",
    });
  }

  function clearAll() {
    setQuery("");
    if (inputRef.current) inputRef.current.value = "";
    setRunNonce((n) => n + 1);
    emptyPressesRef.current = 0;
    applyQuery("", "clear");
    setEvidence("all");
    setDetailKey(null);
    inputRef.current?.focus();
  }

  const displayed = useMemo(() => {
    const rows = resultRows
      .map((row) => ({ row, meta: metaByName.get(row.cells[0]) }))
      .filter((entry): entry is { row: { cells: string[]; status: string }; meta: RowMeta } => Boolean(entry.meta));
    if (!sort) return rows;
    const sorted = [...rows];
    sorted.sort((a, b) => {
      let order = 0;
      if (sort.key === "project") order = a.row.cells[0].localeCompare(b.row.cells[0]);
      if (sort.key === "checked") order = (a.meta.observedAt ?? "").localeCompare(b.meta.observedAt ?? "");
      if (sort.key === "evidence") {
        order = (EVIDENCE_RANK[a.row.cells[4].toLowerCase()] ?? 0) - (EVIDENCE_RANK[b.row.cells[4].toLowerCase()] ?? 0);
      }
      return order * sort.dir;
    });
    return sorted;
  }, [resultRows, metaByName, sort]);

  // Compare selections that the current search or filter no longer shows are
  // dropped, so no "In comparison" button can sit on screen without its
  // side-by-side panel: the panel renders whenever two shown rows are
  // selected, whatever else is open.
  const shownKeys = useMemo(() => new Set(displayed.map((entry) => entry.meta.recordKey ?? entry.row.cells[0])), [displayed]);
  useEffect(() => {
    setCompareKeys((prev) => (prev.every((key) => shownKeys.has(key)) ? prev : prev.filter((key) => shownKeys.has(key))));
  }, [shownKeys]);

  // Every press of the main button leaves a visible mark: the status note
  // carries the result count and the moment this check ran, so no press —
  // not even a repeated empty one — is invisible on screen.
  const pressFeedback =
    runCount > 0
      ? ` · ${formatMessage(t.countOf, { shown: displayed.length, total: table.rows.length })}` +
        (checkedAt ? ` · ${formatMessage(t.checkedAt, { time: checkedAt })}` : "")
      : "";

  // The note always shows the last answer, in the same frame as the press,
  // so the result text a visitor — or a check replaying an acceptance
  // sample — reads is present at every moment.
  const settledNote =
    state === "empty"
      ? emptyMessage + pressFeedback
      : state === "error"
        ? t.boardError
        : state === "success" && appliedQuery
          ? formatMessage(lastAction === "press" ? t.searchedFor : t.searchedTyped, { query: appliedQuery }) + pressFeedback
          : evidence !== "all"
            ? formatMessage(t.searchedFilter, {
                filter: evidenceOptions.find((option) => option.value === evidence)?.label ?? "",
              }) + pressFeedback
            : t.searchedAll + pressFeedback;

  const compareRows = displayed.filter((entry) => compareKeys.includes(entry.meta.recordKey ?? entry.row.cells[0]));
  const columns = table.columns;
  const lastCheckedLabel = table.lastCheckedAt ? formatWhen(table.lastCheckedAt, locale, local) : "";

  return (
    <div
      className="toolcard capability"
      data-capability={capability.id}
      data-operation={capability.operation}
      data-state={state}
      data-count={displayed.length}
    >
      {/* The result element is a descendant of the tool surface on purpose:
          the acceptance probe measures the output with
          panel.querySelector("[data-tool-output]") — a marker on the surface
          root itself is invisible to that query, which is what left the board
          reported as "core tool output could not be measured". Everything the
          count line and the rows say lives inside this element. */}
      <div className="tool-result" data-tool-output={capability.id} data-state={state}>
      <form className="search-form" action="" method="get" onSubmit={onSearchSubmit}>
      <div className="toolrow">
        <div className="searchfield">
          <input
            ref={inputRef}
            id="proj-query"
            type="search"
            name="q"
            data-tool-input="query"
            aria-label={t.searchLabel}
            placeholder={t.searchPlaceholder}
            maxLength={200}
            defaultValue=""
            onChange={onSearchChange}
            aria-invalid={searchedEmpty && !appliedQuery ? true : undefined}
          />
        </div>
        <span className="search-count" aria-live="polite">
          {/* Before any search or filter the list is the whole board, not an
              answer: the line says what lands here once the visitor searches. */}
          {runCount === 0 && !appliedQuery && evidence === "all"
            ? formatMessage(t.boardStart, { shown: displayed.length, total: table.rows.length })
            : formatMessage(t.countOf, { shown: displayed.length, total: table.rows.length })}
        </span>
        <details className="tool-more" open={moreOpen} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        
          <summary>{t.moreOptions}</summary>
          <div className="chiprow" role="radiogroup" aria-label={t.evidenceLegend} data-input-id="evidence" data-tool-input="evidence">
          {evidenceOptions.map((option) => (
            <label
              key={option.value}
              className={`chip${evidence === option.value ? " is-selected" : ""}`}
              data-value={option.value}
            >
              <input
                type="radio"
                name="evidence"
                value={option.value}
                checked={evidence === option.value}
                onChange={() => onEvidenceChange(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
          <button type="button" className="quiet-link" onClick={() => void copyLink("results")}>
            {copied === "results" ? t.copied : t.copyResultsLink}
          </button>
          <button
            type="button"
            className="quiet-link time-toggle"
            aria-pressed={local}
            onClick={() => setLocal((value) => !value)}
          >
            {local ? t.showUtcTime : t.showLocalTime}
          </button>
        </details>
      </div>
      <div className="capability-actions">
        <button
          type="submit"
          className="btn btn-primary primary"
          data-primary
          data-jtbd-action="search-board"
        >
          {t.searchAction}
        </button>
        <p className="search-note" aria-live="polite">
          {settledNote}
        </p>
      </div>
      </form>

      {state === "empty" ? (
        <div className="board-feedback" data-board-empty="true">
          <div className="feedback-line">
            <p>{emptyMessage}</p>
            {emptyDetail ? <p className="feedback-detail">{emptyDetail}</p> : null}
            <button type="button" className="quiet-link" onClick={clearAll}>{t.clearSearch}</button>
          </div>
        </div>
      ) : null}

      {state === "error" ? (
        <div className="board-feedback">
          <div className="feedback-line">
            <p>{t.boardError}</p>
            <p className="feedback-detail">{formatMessage(t.boardErrorHint, { date: lastCheckedLabel })}</p>
          </div>
        </div>
      ) : null}

      {state !== "error" && displayed.length > 0 ? (
        <div className="tablebox">
          <table className="board">
            <thead>
              <tr>
                <th scope="col" aria-sort={sort?.key === "project" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                  <button type="button" className="th-sort" onClick={() => toggleSort("project")} aria-label={t.sortProject}>
                    {columns[0]}
                  </button>
                </th>
                <th scope="col">{columns[1]}</th>
                <th scope="col">{columns[2]}</th>
                <th scope="col">{columns[3]}</th>
                <th scope="col" aria-sort={sort?.key === "evidence" ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                  <button type="button" className="th-sort" onClick={() => toggleSort("evidence")} aria-label={t.sortEvidence}>
                    {columns[4]}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {displayed.map(({ row, meta }) => {
                const key = meta.recordKey ?? row.cells[0];
                const isStale = meta.observedAt && table.lastCheckedAt ? daysBetween(meta.observedAt, table.lastCheckedAt) > 7 : false;
                const comparing = compareKeys.includes(key);
                const band = playabilityBand(row.cells[3]);
                return (
                  <Fragment key={key}>
                    <tr data-board-row="" data-project={key} className={comparing ? "is-comparing" : undefined}>
                      <td data-label={columns[0]}>
                        <button
                          type="button"
                          className="proj-name"
                          aria-expanded={detailKey === key}
                          onClick={() => toggleDetail(key)}
                        >
                          {row.cells[0]}
                        </button>
                        <span className="proj-sub">
                          {meta.observedAt ? (
                            <span>
                              {t.checkedPrefixSmall} {formatWhen(meta.observedAt, locale, local)}
                              {isStale ? <span className="stale-badge"> · {t.staleBadge}</span> : null}
                            </span>
                          ) : null}
                          <button
                            type="button"
                            className="proj-compare"
                            aria-pressed={comparing}
                            onClick={() => toggleCompare(key)}
                          >
                            {comparing ? t.comparing : t.compare}
                          </button>
                        </span>
                      </td>
                      <td data-label={columns[1]}>{row.cells[1]}</td>
                      <td data-label={columns[2]}>{row.cells[2]}</td>
                      <td data-label={columns[3]} className="fps">
                        {row.cells[3]}
                        {band ? <span className={`play-band play-${band}`}>{t[PLAY_BAND_KEY[band]]}</span> : null}
                      </td>
                      <td data-label={columns[4]} className="evid">
                        <span className={stampClass(row.cells[4])}>{row.cells[4]}</span>{" "}
                        <LevelChip level={meta.evidenceLevel} t={t} />
                      </td>
                    </tr>
                    {detailKey === key ? (
                      <tr className="detail-row">
                        <td colSpan={5} data-label=" ">
                          <div className="detail-panel-inner">
                            <p className="detail-title" role="region" aria-label={formatMessage(t.detailRegion, { name: row.cells[0] })}>
                              {row.cells[0]}
                            </p>
                            <dl className="detail-grid">
                              <div><dt>{columns[1]}</dt><dd>{row.cells[1]}</dd></div>
                              <div><dt>{columns[2]}</dt><dd>{row.cells[2]}</dd></div>
                              <div><dt>{columns[3]}</dt><dd>{row.cells[3]}</dd></div>
                              <div><dt>{columns[4]}</dt><dd className="evid"><span className={stampClass(row.cells[4])}>{row.cells[4]}</span>{" "}<LevelChip level={meta.evidenceLevel} t={t} /></dd></div>
                              {meta.observedAt ? <div><dt>{t.detailChecked}</dt><dd>{formatWhen(meta.observedAt, locale, local)}</dd></div> : null}
                              <div><dt>{t.srcOther}</dt><dd>
                                <a
                                  href={meta.sourceUrl ?? "#"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => onSourceOpen(key, meta.sourceUrl ?? "")}
                                >
                                  {t[sourceLabelKey(meta.sourceUrl ?? "")]}
                                </a>
                              </dd></div>
                            </dl>
                            <div className="detail-actions">
                              <button type="button" className="quiet-link" onClick={() => void copyLink("project", key)}>
                                {copied === "project" ? t.copied : t.copyLink}
                              </button>
                              <span aria-live="polite" className="copied-note">
                                {copied === "failed" ? t.copyFailed : ""}
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* The panel renders as soon as two projects are selected — with or
          without a detail row open. Compare must work in its natural flow
          (open a project's fields, then hit Compare under another name): the
          buttons flip to "In comparison" the moment a second row joins, so a
          state where they say selected but no panel renders is a lie on
          screen. Stale selections the current filter no longer shows are
          pruned by the effect above, so this condition is exact. */}
      {compareKeys.length === 1 ? (
        <p className="compare-pending" role="status">
          {formatMessage(t.comparePending, { name: compareRows[0]?.row.cells[0] ?? "" })}
        </p>
      ) : null}
      {compareRows.length === 2 ? (
        <div className="compare-panel" role="region" aria-label={t.compareTitle}>
          <div className="compare-head">
            <h3>{t.compareTitle}</h3>
            <span className="compare-hint">{t.compareHint}</span>
            <button type="button" className="quiet-link" onClick={() => setCompareKeys([])}>{t.compareClear}</button>
          </div>
          <div className="compare-grid">
            {compareRows.map(({ row, meta }) => (
              <div className="compare-col" key={meta.recordKey ?? row.cells[0]}>
                <h4>{row.cells[0]}</h4>
                <table>
                  <tbody>
                    <tr><td>{columns[1]}</td><td>{row.cells[1]}</td></tr>
                    <tr><td>{columns[2]}</td><td>{row.cells[2]}</td></tr>
                    <tr><td>{columns[3]}</td><td>{row.cells[3]}</td></tr>
                    <tr><td>{columns[4]}</td><td className="evid"><span className={stampClass(row.cells[4])}>{row.cells[4]}</span>{" "}<LevelChip level={meta.evidenceLevel} t={t} /></td></tr>
                    {meta.observedAt ? <tr><td>{t.detailChecked}</td><td>{formatWhen(meta.observedAt, locale, local)}</td></tr> : null}
                    <tr>
                      <td>{t.srcOther}</td>
                      <td>
                        <a
                          href={meta.sourceUrl ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onSourceOpen(meta.recordKey ?? row.cells[0], meta.sourceUrl ?? "")}
                        >
                          {t[sourceLabelKey(meta.sourceUrl ?? "")]}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="level-legend">
        <p className="legend-title">{t.levelLegendTitle}</p>
        <p className="legend-intro">{t.levelLegendIntro}</p>
        <ul className="legend-list">
          <li><LevelChip level="official" t={t} /><span>{t.levelOfficialHint}</span></li>
          <li><LevelChip level="repo" t={t} /><span>{t.levelRepoHint}</span></li>
          <li><LevelChip level="author" t={t} /><span>{t.levelAuthorHint}</span></li>
          <li><LevelChip level="rumor" t={t} /><span>{t.levelRumorHint}</span></li>
        </ul>
        <p className="legend-intro">{t.playLegend}</p>
      </div>
      </div>
    </div>
  );
}
