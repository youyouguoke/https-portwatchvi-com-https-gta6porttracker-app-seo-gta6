"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { capabilityRunners } from "@/lib/capabilities";
import type { PageTable } from "@/lib/content";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";
import { daysBetween, formatDay } from "@/lib/format";
import { reportEvent } from "@/lib/telemetry";

export type EvidenceOption = { value: string; label: string };
type SortKey = "project" | "checked" | "evidence";
type BoardState = "idle" | "success" | "empty" | "error";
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

function sourceLabelKey(url: string): keyof UiStrings {
  const lower = url.toLowerCase();
  if (lower.includes("gta6pcporttracker.com")) return "srcTracker";
  if (lower.includes("gtapcport.org")) return "srcProject";
  if (lower.includes("gta6port.app")) return "srcSession";
  if (lower.includes("github.com") && lower.includes("dmca")) return "srcDmca";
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
  language,
}: {
  table: PageTable;
  t: UiStrings;
  capability: { id: string; operation: string };
  evidenceOptions: EvidenceOption[];
  /** Page language for date formatting (locale code; English default). */
  language?: string;
  /** The section's own words (title, intro, cards): searchable, because a
   * query made of them is about the whole board, not about no rows. */
  contextText?: string;
}) {
  const fd = (value?: string) => formatDay(value, language);
  const [query, setQuery] = useState("");
  const [runCount, setRunCount] = useState(0);
  const [checkedAt, setCheckedAt] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [evidence, setEvidence] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [compareKeys, setCompareKeys] = useState<string[]>([]);
  const [copied, setCopied] = useState<Copied>(null);
  const [state, setState] = useState<BoardState>("idle");
  const [runNonce, setRunNonce] = useState(0);
  const [resultRows, setResultRows] = useState<{ cells: string[]; status?: string }[]>([]);
  const [emptyMessage, setEmptyMessage] = useState("");
  const [emptyDetail, setEmptyDetail] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number | undefined>(undefined);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);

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
    void (async () => {
      try {
        const runner = capabilityRunners[capability.id];
        const result = await runner(
          { query: appliedQuery, evidence_status: evidence === "all" ? "" : evidence },
          { dataset, params: { searchContext } },
        );
        if (cancelled) return;
        if (result.status === "empty") {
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
          setCheckedAt(new Date().toLocaleTimeString("en-GB", { hour12: false }));
        }
        const interaction = pendingRef.current;
        pendingRef.current = null;
        if (interaction) {
          reportEvent("task_complete", {
            interaction,
            route: "/",
            result_count: result.table?.rows.length ?? 0,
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
    return () => {
      cancelled = true;
    };
  }, [appliedQuery, evidence, dataset, ageDays, runNonce, searchContext]);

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

  function applyQuery(value: string) {
    const next = value.trim();
    pendingRef.current = "search";
    reportEvent("task_start", { interaction: "search", route: "/" });
    setRunCount((n) => n + 1);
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
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => applyQuery(value), 350);
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      window.clearTimeout(debounceRef.current);
      applyQuery(event.currentTarget.value);
    }
  }

  function onEvidenceChange(value: string) {
    if (value === evidence) return;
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
    setRunNonce((n) => n + 1);
    applyQuery("");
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

  // Every press of the main button leaves a visible mark: the status note
  // carries the result count and the moment this check ran, so no press —
  // not even a repeated empty one — is invisible on screen.
  const pressFeedback =
    runCount > 0
      ? ` · ${formatMessage(t.countOf, { shown: displayed.length, total: table.rows.length })}` +
        (checkedAt ? ` · ${formatMessage(t.checkedAt, { time: checkedAt })}` : "")
      : "";

  const compareRows = displayed.filter((entry) => compareKeys.includes(entry.meta.recordKey ?? entry.row.cells[0]));
  const columns = table.columns;
  const lastCheckedLabel = fd(table.lastCheckedAt);

  return (
    <div
      className="toolcard"
      data-capability={capability.id}
      data-operation={capability.operation}
      data-state={state}
      data-count={displayed.length}
      data-tool-output={capability.id}
    >
      <div className="toolrow">
        <div className="searchfield">
          <input
            ref={inputRef}
            id="query"
            type="search"
            data-tool-input="query"
            aria-label={t.searchLabel}
            placeholder={t.searchPlaceholder}
            maxLength={200}
            value={query}
            onChange={onSearchChange}
            onKeyDown={onSearchKeyDown}
            aria-invalid={undefined}
          />
        </div>
        <span className="search-count" aria-live="polite">
          {formatMessage(t.countOf, { shown: displayed.length, total: table.rows.length })}
        </span>
        <button type="button" className="quiet-link" onClick={() => void copyLink("results")}>
          {copied === "results" ? t.copied : t.copyResultsLink}
        </button>
      </div>
      <div className="capability-actions">
        <button
          type="button"
          className="btn btn-primary primary"
          data-primary
          data-jtbd-action="search-board"
          onClick={() => {
            window.clearTimeout(debounceRef.current);
            applyQuery(query);
          }}
        >
          {t.searchAction}
        </button>
        <p className="search-note" aria-live="polite">
          {state === "empty"
            ? emptyMessage
            : state === "error"
              ? t.boardError
              : state === "success" && appliedQuery
                ? formatMessage(t.searchedFor, { query: appliedQuery }) + pressFeedback
                : evidence !== "all"
                  ? formatMessage(t.searchedFilter, {
                      filter: evidenceOptions.find((option) => option.value === evidence)?.label ?? "",
                    }) + pressFeedback
                  : t.searchedAll + pressFeedback}
        </p>
      </div>
      <div className="chiprow" role="group" aria-label={t.evidenceLegend} data-input-id="evidence" data-tool-input="evidence">
        {evidenceOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className="chip"
            data-value={option.value}
            aria-pressed={evidence === option.value}
            onClick={() => onEvidenceChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {state === "empty" ? (
        <div className="board-feedback">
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

      {state !== "empty" && state !== "error" && displayed.length > 0 ? (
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
                <th scope="col">{t.srcOther}</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map(({ row, meta }) => {
                const key = meta.recordKey ?? row.cells[0];
                const isStale = meta.observedAt && table.lastCheckedAt ? daysBetween(meta.observedAt, table.lastCheckedAt) > 7 : false;
                const comparing = compareKeys.includes(key);
                return (
                  <Fragment key={key}>
                    <tr>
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
                              {t.checkedPrefixSmall} {fd(meta.observedAt)}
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
                      <td data-label={columns[3]} className="fps">{row.cells[3]}</td>
                      <td data-label={columns[4]}>
                        <span className={stampClass(row.cells[4])}>{row.cells[4]}</span>
                      </td>
                      <td data-label={t.srcOther} className="src">
                        <a
                          href={meta.sourceUrl ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onSourceOpen(key, meta.sourceUrl ?? "")}
                        >
                          {t[sourceLabelKey(meta.sourceUrl ?? "")]}
                        </a>
                      </td>
                    </tr>
                    {detailKey === key ? (
                      <tr className="detail-row">
                        <td colSpan={6} data-label=" ">
                          <div className="detail-panel-inner">
                            <p className="detail-title" role="region" aria-label={formatMessage(t.detailRegion, { name: row.cells[0] })}>
                              {row.cells[0]}
                            </p>
                            <dl className="detail-grid">
                              <div><dt>{columns[1]}</dt><dd>{row.cells[1]}</dd></div>
                              <div><dt>{columns[2]}</dt><dd>{row.cells[2]}</dd></div>
                              <div><dt>{columns[3]}</dt><dd>{row.cells[3]}</dd></div>
                              <div><dt>{columns[4]}</dt><dd><span className={stampClass(row.cells[4])}>{row.cells[4]}</span></dd></div>
                              {meta.observedAt ? <div><dt>{t.detailChecked}</dt><dd>{fd(meta.observedAt)}</dd></div> : null}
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

      {compareRows.length === 2 && detailKey === null ? (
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
                    <tr><td>{columns[4]}</td><td><span className={stampClass(row.cells[4])}>{row.cells[4]}</span></td></tr>
                    {meta.observedAt ? <tr><td>{t.detailChecked}</td><td>{fd(meta.observedAt)}</td></tr> : null}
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
    </div>
  );
}
