// Generates the V2.0 detail-page route entries and content documents from the
// canonical tracker data (data/*.json), so the data files stay the single
// source of truth. Idempotent: generated routes are marked and replaced on
// every run; hand-authored routes are never touched.
// Runs in prebuild before validate-tracker-data.mjs.
import { readFileSync, writeFileSync } from "node:fs";

const GENERATED = "generated:tracker-detail";

const projects = JSON.parse(readFileSync("data/projects.json", "utf8"));
const gpus = JSON.parse(readFileSync("data/gpus.json", "utf8"));
const benchmarks = JSON.parse(readFileSync("data/benchmarks.json", "utf8"));
const changes = JSON.parse(readFileSync("data/changes.json", "utf8"));
const official = JSON.parse(readFileSync("data/official-status.json", "utf8"));

const EVIDENCE_LABELS = {
  E1: "Primary evidence",
  E2: "Independent test",
  E3: "Author-reported",
  E4: "Community report",
  E5: "Unconfirmed",
};
const STAGE_LABELS = {
  research: "Research",
  boot: "Boot",
  menu: "Menu",
  gameplay: "Gameplay",
  playable: "Playable",
  stable: "Stable",
};
const fmtDay = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const projectName = (id) => projects.projects.find((p) => p.id === id)?.name ?? id;

// --- content documents -----------------------------------------------------

for (const project of projects.projects) {
  const stageText = project.stage ? STAGE_LABELS[project.stage] : "No publicly confirmed stage";
  const benchCount = benchmarks.benchmarks.filter((b) => b.project_id === project.id).length;
  const eventCount = changes.changes.filter((c) => c.project_id === project.id).length;
  const doc = {
    title: `${project.name} — GTA 6 PC Port Status & History | GTA 6 Port Radar`,
    description: `${project.name}: ${project.furthest_confirmed.slice(0, 120)} Evidence ${project.evidence_level} (${EVIDENCE_LABELS[project.evidence_level]}), last verified ${project.last_verified_at}.`,
    h1: project.name,
    heroText: `${stageText} · Evidence ${project.evidence_level} — ${EVIDENCE_LABELS[project.evidence_level]} · Last verified ${fmtDay(project.last_verified_at)}.`,
    ctas: [{ label: "Back to the board", href: "/", primary: false }],
    sections: [],
    generatedFrom: GENERATED,
    tracker: { kind: "project", slug: project.slug, benchCount, eventCount },
  };
  writeFileSync(`content/proj-${project.slug}.json`, `${JSON.stringify(doc, null, 2)}\n`);
}

const gpuIndexDoc = {
  title: "GTA 6 Port GPU Database: Test Records by Graphics Card | GTA 6 Port Radar",
  description:
    "Every GPU named in a published GTA 6 PC port test, with the project, scene and evidence level behind each figure. Records, not rankings — conditions differ.",
  h1: "GPU database",
  heroText:
    "Graphics cards that appear in published port test records. A figure here is a record from one machine in one scene — never a cross-project ranking.",
  ctas: [{ label: "Back to the board", href: "/", primary: false }],
  sections: [],
  generatedFrom: GENERATED,
  tracker: { kind: "gpu-index" },
};
writeFileSync("content/gpu-database.json", `${JSON.stringify(gpuIndexDoc, null, 2)}\n`);

for (const gpu of gpus.gpus) {
  const records = benchmarks.benchmarks.filter((b) => b.gpu_id === gpu.id);
  const doc = {
    title: `${gpu.model} — GTA 6 Port Test Records | GTA 6 Port Radar`,
    description: `${gpu.model} in GTA 6 PC port testing: ${records.length} published record${records.length === 1 ? "" : "s"} with project, scene and evidence level. Conditions differ between records; no ranking implied.`,
    h1: gpu.model,
    heroText: `${records.length} published test record${records.length === 1 ? "" : "s"} naming this GPU. ${gpu.notes}`,
    ctas: [{ label: "All GPUs", href: "/gpu-database/", primary: false }],
    sections: [],
    generatedFrom: GENERATED,
    tracker: { kind: "gpu", slug: gpu.slug },
  };
  writeFileSync(`content/gpu-${gpu.slug}.json`, `${JSON.stringify(doc, null, 2)}\n`);
}

// --- route entries ----------------------------------------------------------

const config = JSON.parse(readFileSync("lib/site-config.json", "utf8"));
const handAuthored = config.routes.filter((route) => route.generatedFrom !== GENERATED);
const dataDate = projects.observedAt;

const generatedRoutes = [
  {
    path: "/gpu-database/",
    contentKey: "gpu-database",
    title: gpuIndexDoc.title,
    description: gpuIndexDoc.description,
    index: true,
    canonical: "/gpu-database/",
    navLabel: "GPU database",
    role: "directory",
    lastModified: dataDate,
    generatedFrom: GENERATED,
  },
  ...projects.projects.map((project) => ({
    path: `/projects/${project.slug}/`,
    contentKey: `proj-${project.slug}`,
    title: `${project.name} — GTA 6 PC Port Status & History | GTA 6 Port Radar`,
    description: `${project.name}: ${project.furthest_confirmed.slice(0, 120)} Evidence ${project.evidence_level}, last verified ${project.last_verified_at}.`,
    index: true,
    canonical: `/projects/${project.slug}/`,
    navLabel: project.name,
    role: "article",
    lastModified: project.last_verified_at,
    generatedFrom: GENERATED,
  })),
  ...gpus.gpus.map((gpu) => ({
    path: `/gpu-database/${gpu.slug}/`,
    contentKey: `gpu-${gpu.slug}`,
    title: `${gpu.model} — GTA 6 Port Test Records | GTA 6 Port Radar`,
    description: `${gpu.model} in GTA 6 PC port testing: published records with project, scene and evidence level.`,
    index: true,
    canonical: `/gpu-database/${gpu.slug}/`,
    navLabel: gpu.model,
    role: "article",
    lastModified: dataDate,
    generatedFrom: GENERATED,
  })),
];

config.routes = [...handAuthored, ...generatedRoutes];

// GPU database joins the main nav after Projects (PRD §2 information architecture).
if (!config.nav.some((item) => item.href === "/gpu-database/")) {
  const projectsAt = config.nav.findIndex((item) => item.href === "/projects/");
  config.nav.splice(projectsAt >= 0 ? projectsAt + 1 : 1, 0, { label: "GPU database", href: "/gpu-database/" });
}
// …and the footer's Tracker group.
const trackerGroup = (config.footerGroups ?? []).find((group) => group.title === "Tracker");
if (trackerGroup && !trackerGroup.links.some((link) => link.href === "/gpu-database/")) {
  trackerGroup.links.push({ label: "GPU database", href: "/gpu-database/" });
}

writeFileSync("lib/site-config.json", `${JSON.stringify(config, null, 2)}\n`);
console.log(
  `generate-detail-pages: ${projects.projects.length} project pages, ${gpus.gpus.length} GPU pages, 1 GPU index; routes total ${config.routes.length}`,
);
