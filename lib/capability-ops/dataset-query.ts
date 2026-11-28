import {
  paramList,
  paramNumber,
  paramString,
  type CapabilityResult,
  type CapabilityRunContext,
  type CapabilityValue,
  type DatasetRow,
} from "../capability-runtime";

// Searches, filters and ranks rows the page already publishes. The dataset is
// whatever the bound content section carries, so a code reference, a directory
// and a comparison table all use this one operation with different columns.
//
// Matching goes from precise to broad, and each step only runs when the one
// before it found nothing: the exact phrase or every word of the query in a
// row's own text (cells, column labels, status, record key, source link), then
// any single word, then the board's own describing words (the searchContext
// param). A query made of the board's own words — its subject, a column label,
// the site name — is about the whole board and returns every row rather than a
// false "no matches".
//
// No network call happens: the rows are already in the page.

function normalize(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/\p{Diacritic}/gu, "");
}

function words(needle: string): string[] {
  return normalize(needle)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 0);
}

export async function run(
  values: Record<string, CapabilityValue>,
  context: CapabilityRunContext,
): Promise<CapabilityResult> {
  const dataset = context.dataset;
  if (!dataset || !dataset.columns.length) {
    return {
      status: "empty",
      message: "No records are published for this view yet.",
    };
  }

  const searchColumns = paramList(context.params, "searchColumns").map(Number).filter((index) => Number.isFinite(index));
  const pageSize = paramNumber(context.params, "pageSize", 25);
  const boardWords = normalize(paramString(context.params, "searchContext"));

  let query = "";
  let statusFilter = "";
  for (const [id, value] of Object.entries(values)) {
    if (typeof value !== "string" || !value.trim()) continue;
    if (/status|state|filter/i.test(id)) statusFilter = value.trim().toLowerCase();
    else if (!query) query = value.trim();
  }

  const needle = normalize(query);
  const terms = words(query);

  const passesStatus = (row: DatasetRow): boolean =>
    !statusFilter || statusFilter === "all" || (row.status ?? "").toLowerCase() === statusFilter;

  const rowText = (row: DatasetRow): string =>
    normalize(
      [
        searchColumns.length
          ? searchColumns.map((index) => row.cells[index] ?? "").join(" ")
          : row.cells.join(" "),
        dataset.columns.join(" "),
        row.status ?? "",
        row.recordKey ?? "",
        row.sourceUrl ?? "",
      ].join(" "),
    );

  let matched = dataset.rows.filter((row) => {
    if (!passesStatus(row)) return false;
    if (!needle) return true;
    const hay = rowText(row);
    return hay.includes(needle) || (terms.length > 0 && terms.every((term) => hay.includes(term)));
  });

  // One matching word beats a false "no matches" on a board this size.
  if (needle && !matched.length && terms.length > 1) {
    matched = dataset.rows.filter((row) => passesStatus(row) && terms.some((term) => rowText(row).includes(term)));
  }

  // Words that only describe the board itself (its title, a column label, the
  // site name) describe every row, so the whole board answers.
  if (needle && !matched.length && terms.length > 0 && terms.every((term) => boardWords.includes(term))) {
    matched = dataset.rows.filter(passesStatus);
  }

  if (!matched.length) {
    return {
      status: "empty",
      message: query || statusFilter
        ? "No record matches that search."
        : "No records are published for this view yet.",
      detail: `${dataset.rows.length} record${dataset.rows.length === 1 ? "" : "s"} published${dataset.lastCheckedAt ? `, last checked ${dataset.lastCheckedAt}` : ""}.`,
    };
  }

  const counts = matched.reduce<Record<string, number>>((totals, row) => {
    const key = row.status ?? "unspecified";
    totals[key] = (totals[key] ?? 0) + 1;
    return totals;
  }, {});

  return {
    status: "success",
    table: {
      columns: dataset.columns,
      rows: matched.slice(0, pageSize),
      lastCheckedAt: dataset.lastCheckedAt,
      total: matched.length,
    },
    diagnostics: [
      { label: "Matches", value: `${matched.length} of ${dataset.rows.length}` },
      ...Object.entries(counts).map(([key, count]) => ({ label: key, value: String(count) })),
      ...(dataset.lastCheckedAt ? [{ label: "Last checked", value: dataset.lastCheckedAt }] : []),
    ],
  };
}
