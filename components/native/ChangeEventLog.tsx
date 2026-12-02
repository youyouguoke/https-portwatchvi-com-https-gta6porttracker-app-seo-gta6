"use client";

import { useMemo, useState } from "react";
import type { ChangeEvent, TrackerProject } from "@/lib/tracker-data";
import { formatMessage } from "@/lib/ui-strings";
import { formatDay } from "@/lib/format";
import { displayLabel, ns } from "@/lib/native-i18n";
import type { SiteLocale } from "@/lib/site-config";
import { EvidenceChip, cardStyle, numStyle } from "./tracker-ui";
import CopyButton from "./CopyButton";

/** The structured event log on /changelog/ (PRD §7): every reviewed change
 * with type/project filters and a per-event anchor + copy link, so any update
 * can be shared directly. */

type Props = {
  events: ChangeEvent[];
  projects: Pick<TrackerProject, "id" | "slug" | "name">[];
  locale?: SiteLocale;
};

export default function ChangeEventLog({ events, projects, locale }: Props) {
  const n = ns(locale);
  const el = n.eventLog;
  const typeLabel = (value: string) => displayLabel(n.changeTypes, value);
  const [type, setType] = useState("all");
  const [project, setProject] = useState("all");

  const projectName = (id: string) => projects.find((entry) => entry.id === id)?.name ?? id;
  const projectSlug = (id: string) => projects.find((entry) => entry.id === id)?.slug;

  const filtered = useMemo(
    () =>
      events.filter(
        (event) => (type === "all" || event.event_type === type) && (project === "all" || event.project_id === project),
      ),
    [events, type, project],
  );

  const typesPresent = [...new Set(events.map((event) => event.event_type))];

  return (
    <section aria-label={el.ariaLabel} style={{ margin: "28px 0" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end", marginBottom: 16 }}>
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {el.filterType}
          <select className="select" style={{ minWidth: 170 }} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">{el.allTypes}</option>
            {typesPresent.map((entry) => (
              <option key={entry} value={entry}>
                {typeLabel(entry)}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--text-quiet)" }}>
          {el.filterProject}
          <select className="select" style={{ minWidth: 190 }} value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="all">{el.allProjects}</option>
            {projects.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </label>
        <span style={{ ...numStyle, color: "var(--text-quiet)", fontSize: 14, paddingBottom: 10 }}>
          {formatMessage(el.eventsCount, { shown: filtered.length, total: events.length })}
        </span>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        {filtered.map((event) => (
          <article key={event.event_id} id={event.event_id} style={cardStyle}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
              <span style={{ ...numStyle, color: "var(--text-quiet)" }}>{formatDay(event.event_date, locale?.code)}</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: event.event_type === "taken_down" ? "var(--warning)" : "var(--accent)",
                }}
              >
                {typeLabel(event.event_type)}
              </span>
              <EvidenceChip level={event.evidence_level} />
            </div>
            <p style={{ margin: "8px 0 6px" }}>
              {projectSlug(event.project_id) ? (
                <a href={`/projects/${projectSlug(event.project_id)}/`}>
                  <strong>{projectName(event.project_id)}</strong>
                </a>
              ) : (
                <strong>{projectName(event.project_id)}</strong>
              )}{" "}
              — {event.previous_value ? <span style={{ color: "var(--text-quiet)" }}>{event.previous_value} → </span> : null}
              {event.new_value}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", fontSize: 14 }}>
              <a href={event.source_url} target="_blank" rel="noopener noreferrer">
                {el.source}
              </a>
              <CopyButton text={`https://gta6portradar.app/changelog/#${event.event_id}`} label={el.copyEventLink} copiedLabel={n.copy.copied} failedLabel={n.copy.failed} />
            </div>
          </article>
        ))}
        {filtered.length === 0 ? (
          <div style={cardStyle}>
            <p style={{ margin: 0, color: "var(--text-quiet)" }}>{el.noMatch}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
