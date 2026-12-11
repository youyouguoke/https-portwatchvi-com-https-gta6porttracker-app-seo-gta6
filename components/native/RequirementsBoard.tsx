"use client";

import { useMemo, useState } from "react";
import { benchmarks, projects, gpus, EVIDENCE_LABELS, type Benchmark } from "@/lib/tracker-data";
import { formatDay } from "@/lib/format";

type Row = Benchmark & { projectName: string; hardware: string };

const byProject = new Map(projects.map((project) => [project.id, project]));
const byGpu = new Map(gpus.map((gpu) => [gpu.id, gpu]));

const rows: Row[] = benchmarks
  .filter((benchmark) => benchmark.fps_text)
  .map((benchmark) => {
    const project = byProject.get(benchmark.project_id);
    const gpu = benchmark.gpu_id ? byGpu.get(benchmark.gpu_id) : null;
    return {
      ...benchmark,
      projectName: project?.name ?? benchmark.project_id,
      hardware: gpu ? gpu.model : "Machine not stated",
    };
  });

const gpuOptions = gpus.filter((gpu) => rows.some((row) => row.gpu_id === gpu.id));

/** The board's frame-rate, hardware and evidence-level rows behind "can I run
 * a GTA 6 port": filter by the card a row was measured on, or pick two rows to
 * set side by side. Read-only on purpose — a row is a measurement, not a spec. */
export default function RequirementsBoard() {
  const [gpu, setGpu] = useState("all");
  const [compare, setCompare] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const visible = useMemo(() => (gpu === "all" ? rows : rows.filter((row) => row.gpu_id === gpu)), [gpu]);
  const chosen = picked.map((id) => rows.find((row) => row.id === id)).filter((row): row is Row => Boolean(row));

  const toggle = (id: string) =>
    setPicked((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current.slice(-1), id]));

  return (
    <div className="ciri-board" data-tool="port-requirements" data-state="ok">
      <div className="ciri-controls">
        <label>
          Graphics card
          <select id="ciri-gpu" value={gpu} onChange={(event) => setGpu(event.target.value)}>
            <option value="all">All tested cards</option>
            {gpuOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.model}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn-ghost"
          id="ciri-compare"
          aria-pressed={compare}
          onClick={() => {
            setCompare((current) => !current);
            setPicked([]);
          }}
        >
          {compare ? "Stop comparing" : "Compare two rows"}
        </button>
      </div>
      {compare && chosen.length === 2 ? (
        <p className="ciri-verdict" data-tool-output role="status">
          {chosen[0].hardware} — {chosen[0].projectName}: {chosen[0].fps_text} ({chosen[0].test_scene}).{" "}
          {chosen[1].hardware} — {chosen[1].projectName}: {chosen[1].fps_text} ({chosen[1].test_scene}). Each figure
          is one build in one scene; the card with the higher frame rate is not a requirement for the other.
        </p>
      ) : null}
      <div className="tablebox">
        <table>
          <caption>Frame rate reported on each card, with the evidence level behind it</caption>
          <thead>
            <tr>
              {compare ? <th scope="col">Compare</th> : null}
              <th scope="col">Project</th>
              <th scope="col">Frame rate</th>
              <th scope="col">Hardware</th>
              <th scope="col">Evidence level</th>
            </tr>
          </thead>
          <tbody data-tool-output>
            {visible.map((row) => (
              <tr key={row.id}>
                {compare ? (
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Compare ${row.projectName} on ${row.hardware}`}
                      checked={picked.includes(row.id)}
                      onChange={() => toggle(row.id)}
                    />
                  </td>
                ) : null}
                <td>
                  {row.projectName}
                  <span className="ciri-scene">{row.test_scene}</span>
                </td>
                <td>{row.fps_text}</td>
                <td>{row.hardware}</td>
                <td>
                  {EVIDENCE_LABELS[row.evidence_level]} ({row.evidence_level})
                  <span className="ciri-scene">Checked {formatDay(row.verified_at, "en-US")}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ciri-note">
        {visible.length} of {rows.length} measured rows shown. A row is what one build did on one machine in one
        scene; it is not a minimum or recommended spec.
      </p>
    </div>
  );
}
