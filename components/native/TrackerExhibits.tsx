// The tables the /projects/ and /methodology/ pages show beside their copy.
// Every value is read from lib/tracker-data (data/*.json): nothing here holds
// a project fact of its own.
import {
  projects,
  changes,
  leaderboard,
  EVIDENCE_LABELS,
  STAGE_LABELS,
  dataAsOf,
  type EvidenceLevel,
  type Stage,
} from "@/lib/tracker-data";
import { formatDay } from "@/lib/format";
import type { ReactNode } from "react";
import type { SiteLocale } from "@/lib/site-config";
import { ns } from "@/lib/native-i18n";

const locale = "en";

function Table({ caption, head, children }: { caption: string; head: string[]; children: ReactNode }) {
  return (
    <div className="ss-scroll">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const day = (iso: string) => formatDay(iso, locale);

/** The page a row's values come from, named by its host: a reader can tell a
 * repository from a news page before clicking. */
function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const STATUS_TEXT: Record<string, string> = {
  active: "Active",
  inactive: "Inactive",
  archived: "Archived",
  "taken-down": "Taken down",
  unknown: "Status unknown",
};

/** The homepage board's rows: progress, evidence level, last verified date,
 * each project name linking to its own page. */
export function BoardRowsTable() {
  return (
    <Table
      caption="Tracked projects, in board order"
      head={["Project", "Progress", "Evidence level", "Last verified"]}
    >
      {leaderboard.map((project) => (
        <tr key={project.id}>
          <td>
            <a href={`/projects/${project.slug}/`}>{project.name}</a>
            <br />
            <small>{STATUS_TEXT[project.status]}</small>
          </td>
          <td>
            {project.stage ? (
              <>
                <strong>{STAGE_LABELS[project.stage]}</strong>
                <br />
              </>
            ) : (
              <strong>Unverified</strong>
            )}
            {project.furthest_confirmed}
          </td>
          <td>
            {project.evidence_level} · {EVIDENCE_LABELS[project.evidence_level]}
          </td>
          <td>
            <time dateTime={project.last_verified_at}>{day(project.last_verified_at)}</time>
          </td>
        </tr>
      ))}
    </Table>
  );
}

/** Projects grouped by what a visitor can use today. */
export function UsabilityLists() {
  const inGame = projects.filter(
    (p) => p.stage === "gameplay" || p.stage === "playable" || p.stage === "stable",
  );
  const demo = projects.filter((p) => p.stage === "boot" || p.stage === "menu");
  const code = projects.filter((p) => !inGame.includes(p) && !demo.includes(p));
  const line = (p: (typeof projects)[number]) => (
    <li key={p.id}>
      <a href={`/projects/${p.slug}/`}>{p.name}</a>
      {p.stage && p.fps_text ? `: ${p.fps_text}` : ""}
      {p.stage ? "" : `: ${STATUS_TEXT[p.status]}, no stage confirmed (last verified ${day(p.last_verified_at)})`}
    </li>
  );
  return (
    <>
      <h3>Gets into the game</h3>
      <ul>{inGame.map(line)}</ul>
      <h3>Demo only (boots or reaches a menu)</h3>
      {demo.length ? <ul>{demo.map(line)}</ul> : <p>No tracked project sits here today.</p>}
      <h3>Code only, or nothing public left</h3>
      <ul>{code.map(line)}</ul>
    </>
  );
}

const STAGE_ORDER: Stage[] = ["research", "boot", "menu", "gameplay", "playable", "stable"];

/** The board as a stage ladder: every stage in board order, from the earliest
 * confirmed point to the furthest, each rung naming the projects confirmed
 * there. A rung nobody has reached stays visible as an empty one. */
export function StageLadder({ locale }: { locale?: SiteLocale | string }) {
  const note = ns(locale).dashboard.ladderEmpty;
  const noStage = projects.filter((p) => !p.stage);
  const rows = STAGE_ORDER.map((stage) => ({
    stage,
    label: STAGE_LABELS[stage],
    members: projects.filter((p) => p.stage === stage),
  })).reverse();
  return (
    <ul className="stage-ladder" aria-label="Tracked projects by the furthest stage confirmed">
      {rows.map(({ stage, label, members }) => (
        <li key={stage} className={members.length ? "" : "empty"}>
          <span className="rung">
            {label}
            {members.length ? (
              <small>
                {members.length === 1 ? "1 project" : `${members.length} projects`}
              </small>
            ) : null}
          </span>
          {members.length ? (
            <ul className="rung-projects">
              {members.map((p) => (
                <li key={p.id}>
                  <a href={`/projects/${p.slug}/`}>{p.name}</a>
                  {p.furthest_confirmed ? ` — ${p.furthest_confirmed}` : ""}
                </li>
              ))}
            </ul>
          ) : (
            <span aria-hidden="true">—</span>
          )}
        </li>
      ))}
      {noStage.length ? (
        <li className="empty">
          <span className="rung">
            No stage confirmed
            <small>{noStage.length === 1 ? "1 project" : `${noStage.length} projects`}</small>
          </span>
          <ul className="rung-projects">
            {noStage.map((p) => (
              <li key={p.id}>
                <a href={`/projects/${p.slug}/`}>{p.name}</a>
              </li>
            ))}
          </ul>
        </li>
      ) : null}
      {rows.some((row) => row.members.length === 0) ? (
        <li className="empty-note">
          <span>{note}</span>
        </li>
      ) : null}
    </ul>
  );
}

const EVENT_TEXT: Record<string, string> = {
  stage_changed: "Progress changed",
  evidence_upgrade: "Evidence level raised",
  new_benchmark: "New benchmark record",
  benchmark_updated: "Benchmark record updated",
  taken_down: "Taken down",
  new_project: "Added to the board",
  status_changed: "Status changed",
};

/** Approved change events of the 14 days before the data's as-of date. */
export function RecentChangesList() {
  const cutoff = new Date(dataAsOf);
  cutoff.setUTCDate(cutoff.getUTCDate() - 14);
  const byProject = new Map(projects.map((p) => [p.id, p]));
  const events = changes
    .filter((event) => new Date(event.event_date) >= cutoff)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
  return (
    <Table caption={`Changes from ${day(cutoff.toISOString())} to ${day(dataAsOf)}`} head={["Date", "Project", "Change"]}>
      {events.map((event) => {
        const project = byProject.get(event.project_id);
        return (
          <tr key={event.event_id}>
            <td>
              <time dateTime={event.event_date}>{day(event.event_date)}</time>
            </td>
            <td>{project ? <a href={`/projects/${project.slug}/`}>{project.name}</a> : event.project_id}</td>
            <td>{`${EVENT_TEXT[event.event_type] ?? "Update"}: ${event.new_value}`}</td>
          </tr>
        );
      })}
    </Table>
  );
}

/** Each evidence level, what it requires, and a tracked project that holds it. */
export function EvidenceLevelTable() {
  const requirements: Record<EvidenceLevel, string> = {
    E1: "Primary public evidence: an official statement, a legal notice or the contents of a public repository that anyone can open.",
    E2: "An independent, re-checkable test: a session observed by someone outside the project, with the recording still available.",
    E3: "The project author's own claim in a README or public post, not yet repeated by anyone else.",
    E4: "A community or third-party report with a linkable source, weaker than an observed test.",
    E5: "Unconfirmed: a message with nothing checkable behind it. A row stays here until a source appears.",
  };
  const rows = (Object.keys(requirements) as EvidenceLevel[])
    .map((level) => ({ level, example: leaderboard.find((p) => p.evidence_level === level) }))
    .filter((row) => row.example);
  return (
    <Table caption="Evidence levels with a tracked example for each" head={["Level", "What it takes", "Example on this board", "Source"]}>
      {rows.map(({ level, example }) => (
        <tr key={level}>
          <td>
            <strong>{level}</strong>
            <br />
            {EVIDENCE_LABELS[level]}
          </td>
          <td>{requirements[level]}</td>
          <td>
            <a href={`/projects/${example?.slug}/`}>{example?.name}</a>
            <br />
            {example?.furthest_confirmed}
          </td>
          <td>
            {example?.source_url ? (
              <a href={example.source_url} target="_blank" rel="noopener noreferrer">
                {hostOf(example.source_url)}
              </a>
            ) : (
              "No source yet"
            )}
          </td>
        </tr>
      ))}
    </Table>
  );
}
