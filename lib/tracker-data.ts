// Loads the canonical tracker data (data/*.json) and derives every dashboard
// number at build time. Nothing here invents a value: a stat that cannot be
// computed from the files comes back as null and the UI renders "N/A".
import projectsFile from "../data/projects.json";
import gpusFile from "../data/gpus.json";
import benchmarksFile from "../data/benchmarks.json";
import changesFile from "../data/changes.json";
import officialFile from "../data/official-status.json";

export type EvidenceLevel = "E1" | "E2" | "E3" | "E4" | "E5";
export type Stage = "research" | "boot" | "menu" | "gameplay" | "playable" | "stable";

export type TrackerProject = {
  id: string;
  slug: string;
  name: string;
  status: "active" | "inactive" | "archived" | "taken-down" | "unknown";
  stage: Stage | null;
  evidence_level: EvidenceLevel;
  board_label: string;
  code_availability: string;
  furthest_confirmed: string;
  fps_text: string | null;
  last_verified_at: string;
  source_url: string;
  /** Optional long-form notes (markdown links allowed). Only facts from the row's own sources. */
  detail?: {
    known: string[];
    players: string[];
    watching: string[];
    verified?: string[];
    statusPlain?: string;
    knownTitle?: string;
    statusTitle?: string;
    playersTitle?: string;
    watchingTitle?: string;
  };
};

export type Benchmark = {
  id: string;
  project_id: string;
  gpu_id: string | null;
  resolution: string | null;
  graphics_settings: string | null;
  test_scene: string;
  fps_average: number | null;
  fps_minimum: number | null;
  fps_maximum: number | null;
  fps_text: string | null;
  frame_time_ms: number | null;
  source_url: string;
  evidence_level: EvidenceLevel;
  verified_at: string;
};

export type ChangeEvent = {
  event_id: string;
  project_id: string;
  event_type: string;
  previous_value: string | null;
  new_value: string;
  event_date: string;
  evidence_level: EvidenceLevel;
  source_url: string;
  review_status: "pending" | "approved" | "rejected";
};

export const projects = projectsFile.projects as TrackerProject[];
export const gpus = gpusFile.gpus;
export const benchmarks = benchmarksFile.benchmarks as Benchmark[];
export const changes = (changesFile.changes as ChangeEvent[]).filter(
  (event) => event.review_status === "approved",
);
export const officialStatus = officialFile.official_release;

export const EVIDENCE_LABELS: Record<EvidenceLevel, string> = {
  E1: "Primary evidence",
  E2: "Independent test",
  E3: "Author-reported",
  E4: "Community report",
  E5: "Unconfirmed",
};

export const STAGE_LABELS: Record<Stage, string> = {
  research: "Research",
  boot: "Boot",
  menu: "Menu",
  gameplay: "Gameplay",
  playable: "Playable",
  stable: "Stable",
};

const stageRank = (stage: Stage | null) => (stage ? projectsFile.stageLadder.indexOf(stage) : -1);
const evidenceRank = (level: EvidenceLevel) => Number(level.slice(1));

/** Leaderboard order (PRD §4.5): confirmed stage first, then evidence level,
 * then most recently verified. Never an unverifiable percentage. */
export const leaderboard = [...projects].sort((a, b) => {
  const stageDiff = stageRank(b.stage) - stageRank(a.stage);
  if (stageDiff !== 0) return stageDiff;
  const evidenceDiff = evidenceRank(a.evidence_level) - evidenceRank(b.evidence_level);
  if (evidenceDiff !== 0) return evidenceDiff;
  return b.last_verified_at.localeCompare(a.last_verified_at);
});

export const stageDistribution = projectsFile.stageLadder.map((stage) => ({
  stage: stage as Stage,
  count: projects.filter((project) => project.stage === stage).length,
}));

export const dataAsOf = [projectsFile.observedAt, benchmarksFile.observedAt, changesFile.observedAt]
  .sort()
  .at(-1) as string;

export const stats = {
  trackedProjects: projects.length,
  playableProjects: projects.filter(
    (project) => project.status === "active" && (project.stage === "playable" || project.stage === "stable"),
  ).length,
  verifiedBenchmarks: benchmarks.filter((bench) => bench.evidence_level === "E1" || bench.evidence_level === "E2")
    .length,
  recentUpdates: changes.filter((event) => {
    const cutoff = new Date(dataAsOf);
    cutoff.setDate(cutoff.getDate() - 30);
    return new Date(event.event_date) >= cutoff;
  }).length,
};

export const recentChanges = [...changes].sort((a, b) => b.event_date.localeCompare(a.event_date));

export const projectById = new Map(projects.map((project) => [project.id, project]));
export const gpuById = new Map(gpus.map((gpu) => [gpu.id, gpu]));

export const benchmarksWithContext = benchmarks.map((bench) => ({
  ...bench,
  project: projectById.get(bench.project_id) ?? null,
  gpu: bench.gpu_id ? (gpuById.get(bench.gpu_id) ?? null) : null,
}));
