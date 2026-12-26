export type TaskMomentRow = {
  id: string;
  task_id: string;
  created_at: string;
};

// Picks the most recent moment per task from an *unordered* batch.
//
// The reads that feed this are paginated by `id` (keyset — see
// src/lib/api/fetchAll.ts), so rows no longer arrive newest-first and the
// "first row wins" shortcut these callers used is gone. Comparing timestamps
// here is what replaces the former `.order('created_at', { ascending: false })`
// — and it is strictly more robust, since it no longer depends on the page
// boundaries lining up with the sort order.
export function latestMomentPerTask<T extends TaskMomentRow>(
  rows: T[]
): Map<string, T> {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const current = latest.get(row.task_id);
    if (!current || isNewer(row, current)) latest.set(row.task_id, row);
  }
  return latest;
}

function isNewer<T extends TaskMomentRow>(candidate: T, current: T): boolean {
  const a = Date.parse(candidate.created_at);
  const b = Date.parse(current.created_at);
  const aBad = Number.isNaN(a);
  const bBad = Number.isNaN(b);
  // A row we can't date never beats one we can, in either arrival order.
  if (aBad !== bBad) return bBad;
  if (aBad && bBad) {
    // Both unparsable: compare the raw strings, so the outcome still doesn't
    // depend on the order the rows happened to arrive in.
    if (candidate.created_at !== current.created_at)
      return candidate.created_at > current.created_at;
  } else if (a !== b) {
    return a > b;
  }
  // Same instant: highest id wins, matching the `.order('id', { ascending:
  // false })` tie-break that used to decide this server-side.
  return candidate.id > current.id;
}
