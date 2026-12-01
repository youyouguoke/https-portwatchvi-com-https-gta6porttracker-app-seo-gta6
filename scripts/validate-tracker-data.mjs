// Tracker data integrity gate (V2.0 PRD §11.2). Runs in prebuild; a failure
// stops the build so bad data never reaches the live site.
// Checks: JSON parses, required fields, enum values, unique ids/slugs,
// cross-file references (benchmark→project/gpu, change→project), date
// formats, https source URLs, and no FPS number without an evidence level.
import { readFileSync } from "node:fs";

const STAGES = ["research", "boot", "menu", "gameplay", "playable", "stable"];
const STATUSES = ["active", "inactive", "archived", "taken-down", "unknown"];
const EVIDENCE = ["E1", "E2", "E3", "E4", "E5"];
const EVENT_TYPES = ["stage_changed", "new_project", "new_benchmark", "evidence_upgrade", "status_change", "data_correction", "taken_down"];
const REVIEW = ["pending", "approved", "rejected"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const load = (name) => {
  try {
    return JSON.parse(readFileSync(`data/${name}.json`, "utf8"));
  } catch (error) {
    errors.push(`data/${name}.json: ${error.message}`);
    return null;
  }
};

const projects = load("projects");
const gpus = load("gpus");
const benchmarks = load("benchmarks");
const changes = load("changes");
const official = load("official-status");
const sources = load("sources");

const checkDate = (value, where, { nullable = false } = {}) => {
  if (value == null || value === "") {
    if (!nullable) errors.push(`${where}: missing date`);
    return;
  }
  if (!DATE_RE.test(value)) errors.push(`${where}: bad date format "${value}"`);
};
const checkUrl = (value, where) => {
  if (typeof value !== "string" || !value.startsWith("https://")) {
    errors.push(`${where}: source_url must be an https URL`);
  }
};

if (projects && gpus && benchmarks && changes && official && sources) {
  const projectIds = new Set();
  const slugs = new Set();
  for (const p of projects.projects ?? []) {
    const where = `projects.${p.slug ?? p.id ?? "?"}`;
    for (const key of ["id", "slug", "name", "status", "evidence_level", "last_verified_at", "source_url"]) {
      if (p[key] == null || p[key] === "") errors.push(`${where}: missing ${key}`);
    }
    if (projectIds.has(p.id)) errors.push(`${where}: duplicate id ${p.id}`);
    if (slugs.has(p.slug)) errors.push(`${where}: duplicate slug ${p.slug}`);
    projectIds.add(p.id);
    slugs.add(p.slug);
    if (p.stage != null && !STAGES.includes(p.stage)) errors.push(`${where}: bad stage "${p.stage}"`);
    if (!STATUSES.includes(p.status)) errors.push(`${where}: bad status "${p.status}"`);
    if (!EVIDENCE.includes(p.evidence_level)) errors.push(`${where}: bad evidence_level "${p.evidence_level}"`);
    checkDate(p.last_verified_at, `${where}.last_verified_at`);
    checkUrl(p.source_url, `${where}.source_url`);
  }

  const gpuIds = new Set((gpus.gpus ?? []).map((g) => g.id));
  for (const g of gpus.gpus ?? []) {
    if (!g.id || !g.slug || !g.model) errors.push(`gpus.${g.id ?? "?"}: missing id/slug/model`);
  }

  const benchIds = new Set();
  for (const b of benchmarks.benchmarks ?? []) {
    const where = `benchmarks.${b.id ?? "?"}`;
    if (benchIds.has(b.id)) errors.push(`${where}: duplicate id`);
    benchIds.add(b.id);
    if (!projectIds.has(b.project_id)) errors.push(`${where}: unknown project_id ${b.project_id}`);
    if (b.gpu_id != null && !gpuIds.has(b.gpu_id)) errors.push(`${where}: unknown gpu_id ${b.gpu_id}`);
    if (!EVIDENCE.includes(b.evidence_level)) errors.push(`${where}: bad evidence_level`);
    checkDate(b.verified_at, `${where}.verified_at`);
    checkUrl(b.source_url, `${where}.source_url`);
    const hasNumber = [b.fps_average, b.fps_minimum, b.fps_maximum].some((v) => typeof v === "number");
    if (hasNumber && !b.evidence_level) errors.push(`${where}: FPS numbers without evidence level`);
    if (!hasNumber && !b.fps_text) errors.push(`${where}: no FPS figure at all (drop the record or fill fps_text)`);
  }

  for (const c of changes.changes ?? []) {
    const where = `changes.${c.event_id ?? "?"}`;
    if (!projectIds.has(c.project_id)) errors.push(`${where}: unknown project_id ${c.project_id}`);
    if (!EVENT_TYPES.includes(c.event_type)) errors.push(`${where}: bad event_type "${c.event_type}"`);
    if (!EVIDENCE.includes(c.evidence_level)) errors.push(`${where}: bad evidence_level`);
    if (!REVIEW.includes(c.review_status)) errors.push(`${where}: bad review_status`);
    checkDate(c.event_date, `${where}.event_date`);
    checkUrl(c.source_url, `${where}.source_url`);
  }

  if (!official.official_release) errors.push("official-status: missing official_release");
  else {
    checkDate(official.official_release.last_checked, "official-status.last_checked");
    checkUrl(official.official_release.source_url, "official-status.source_url");
  }
  for (const s of sources.sources ?? []) checkUrl(s.url, `sources.${s.id ?? "?"}.url`);

  if (errors.length === 0) {
    console.log(
      `[tracker-gate] projects=${projects.projects.length} gpus=${gpus.gpus.length} benchmarks=${benchmarks.benchmarks.length} changes=${changes.changes.length} sources=${sources.sources.length} — OK`,
    );
  }
}

if (errors.length > 0) {
  console.error("[tracker-gate] FAILED:");
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}
