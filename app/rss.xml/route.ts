// RSS 2.0 feed of the reviewed change events (data/changes.json), newest
// first. Static at build time like every other route; the feed updates when
// the data does, never on a request.
import { absoluteSiteUrl } from "@/lib/site-config";
import { changes, dataAsOf, projectById } from "@/lib/tracker-data";

export const dynamic = "force-static";

const TYPE_LABELS: Record<string, string> = {
  stage_changed: "Stage changed",
  new_project: "New project",
  new_benchmark: "New benchmark",
  evidence_upgrade: "Evidence upgrade",
  status_change: "Status change",
  data_correction: "Data correction",
  taken_down: "Taken down",
};

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const origin = absoluteSiteUrl("/").replace(/\/$/, "");
  const items = [...changes]
    .sort((a, b) => b.event_date.localeCompare(a.event_date))
    .map((event) => {
      const project = projectById.get(event.project_id);
      const title = `${TYPE_LABELS[event.event_type] ?? event.event_type}: ${project?.name ?? event.project_id}`;
      const link = `${origin}/changelog/#${event.event_id}`;
      const description = `${event.previous_value ? `${event.previous_value} → ` : ""}${event.new_value} (evidence ${event.evidence_level}; source: ${event.source_url})`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(`${event.event_date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>GTA 6 Port Radar — Change Log</title>
    <link>${origin}/changelog/</link>
    <description>Reviewed changes to the GTA 6 PC port board: stage updates, benchmarks, evidence upgrades, takedowns and corrections. Data as of ${dataAsOf}.</description>
    <language>en</language>
    <lastBuildDate>${new Date(`${dataAsOf}T00:00:00Z`).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
