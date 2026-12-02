"use client";

import { useMemo, useState } from "react";
import type { TrackerProject } from "@/lib/tracker-data";
import { EVIDENCE_LABELS } from "@/lib/tracker-data";
import { formatMessage } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { displayLabel, ns } from "@/lib/native-i18n";
import type { SiteLocale } from "@/lib/site-config";
import { EvidenceChip, cardStyle, numStyle } from "./tracker-ui";

/** Interactive project directory for /projects/ (PRD §4): filter by stage,
 * evidence and status; sort by confirmed stage, evidence, or verification
 * date — never by an author's own percentage. Runs fully in the browser over
 * the build-time data snapshot handed down as props. UI strings follow the
 * page locale via lib/native-i18n.ts. */

type Props = {
  projects: TrackerProject[];
  stageOrder: string[];
  dataAsOf: string;
  locale?: SiteLocale;
};

const selectStyle: React.CSSProperties = { minWidth: 150 };

function rank(project: TrackerProject, stageOrder: string[]) {
  return project.stage ? stageOrder.indexOf(project.stage) : -1;
}

export default function ProjectDirectory({ projects, stageOrder, dataAsOf, locale }: Props) {
  const n = ns(locale);
  const d = n.directory;
  const [stage, setStage] = useState("all");
  const [evidence, setEvidence] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("stage");

  const filtered = useMemo(() => {
    const rows = projects.filter(
      (project) =>
        (stage === "all" || project.stage === stage) &&
        (evidence === "all" || project.evidence_level === evidence) &&
        (status === "all" || project.status === status),
    );
    return rows.sort((a, b) => {
      if (sort === "stage") {
        const diff = rank(b, stageOrder) - rank(a, stageOrder);
        if (diff !== 0) return diff;
        const ev = Number(a.evidence_level.slice(1)) - Number(b.evidence_level.slice(1));
        if (ev !== 0) return ev;
      }
      if (sort === "evidence") {
        const ev = Number(a.evidence_level.slice(1)) - Number(b.evidence_level.slice(1));
        if (ev !== 0) return ev;
      }
      return b.last_verified_at.localeCompare(a.last_verified_at);
    });
  }, [projects, stage, evidence, status, sort, stageOrder]);

  const stagesPresent = stageOrder.filter((entry) => projects.some((project) => project.stage === entry));

  return (
    <section aria-label={d.ariaLabel} style={{ margin: "28px 0" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "end",
          marginBottom: 16,
        }}
      >
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {d.filterStage}
          <select className="select" style={selectStyle} value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="all">{d.allStages}</option>
            {stagesPresent.map((entry) => (
              <option key={entry} value={entry}>
                {displayLabel(n.stages, entry)}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {d.filterEvidence}
          <select className="select" style={selectStyle} value={evidence} onChange={(e) => setEvidence(e.target.value)}>
            <option value="all">{d.allLevels}</option>
            {Object.entries(EVIDENCE_LABELS).map(([code]) => (
              <option key={code} value={code}>
                {displayLabel(n.evidenceLevels, code)}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {d.filterStatus}
          <select className="select" style={selectStyle} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">{d.allStatuses}</option>
            <option value="active">{displayLabel(n.projectStatus, "active")}</option>
            <option value="unknown">{displayLabel(n.projectStatus, "unknown")}</option>
            <option value="taken-down">{displayLabel(n.projectStatus, "taken-down")}</option>
          </select>
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {d.sortLabel}
          <select className="select" style={selectStyle} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="stage">{d.sortStageEvidence}</option>
            <option value="evidence">{d.sortEvidence}</option>
            <option value="updated">{d.sortRecentlyVerified}</option>
          </select>
        </label>
        <span style={{ ...numStyle, color: "var(--text-quiet)", fontSize: 14, paddingBottom: 10 }}>
          {formatMessage(d.countOf, { shown: filtered.length, total: projects.length, date: dataAsOf })}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
          {filtered.map((project) => (
            <article key={project.id} style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 18 }}>{project.name}</h3>
                <EvidenceChip level={project.evidence_level} />
              </div>
              <div style={{ fontSize: 14 }}>
                <strong>{project.stage ? displayLabel(n.stages, project.stage) : d.stageNotConfirmed}</strong>
                <span style={{ color: "var(--text-quiet)" }}> · {displayLabel(n.projectStatus, project.status)}</span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--text-quiet)", flex: 1 }}>
                {project.furthest_confirmed}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                <span style={{ ...numStyle, color: "var(--text-quiet)" }}>{formatMessage(d.verifiedPrefix, { date: formatDay(project.last_verified_at, locale?.code) })}</span>
                <a href={`/projects/${project.slug}/`}>{d.viewDetails}</a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div style={cardStyle}>
          <p style={{ margin: 0, color: "var(--text-quiet)" }}>
            {d.noMatch}{" "}
            <button
              type="button"
              onClick={() => {
                setStage("all");
                setEvidence("all");
                setStatus("all");
              }}
              style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", font: "inherit", padding: 0, textDecoration: "underline" }}
            >
              {d.clearFilters}
            </button>
          </p>
        </div>
      )}
    </section>
  );
}
