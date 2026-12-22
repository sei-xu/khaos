const PAGE_SIZE = 1000;
// Fallback cap used only when the first page doesn't come back with a row
// count (so a misbehaving backend still can't loop forever). When the count
// is known, the loop below stops once it has read that many rows instead, so
// a shrunk `db-max-rows` can't be mistaken for the end.
const MAX_PAGES = 50;

type PageResult<T> = {
  data: T[] | null;
  error: unknown;
  count?: number | null;
};

// Supabase/PostgREST caps a response at `db-max-rows` (1000 by default) even
// without an explicit .limit(), so a plain .select('*') on a table that grows
// past that silently truncates. This walks the table in PAGE_SIZE windows via
// .range(), asking for an exact row count on the first page so it knows how
// many rows to expect and keeps paging until it has them all — a short page
// (e.g. `db-max-rows` reduced below PAGE_SIZE) no longer looks like the end.
// Falls back to stopping on a short page when the count isn't available. The
// query built by makePage must carry a stable .order(), or rows can repeat or
// be skipped across pages.
export async function fetchAllPages<T>(
  makePage: (
    from: number,
    to: number,
    withCount: boolean
  ) => Promise<PageResult<T>>,
  maxPages: number = MAX_PAGES
): Promise<T[]> {
  const rows: T[] = [];
  let total: number | null = null;
  for (let page = 0; page < maxPages; page++) {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, error, count } = await makePage(from, to, page === 0);
    if (error) throw error;
    if (page === 0 && typeof count === 'number') total = count;
    const batch = data ?? [];
    rows.push(...batch);
    if (total !== null ? rows.length >= total : batch.length < PAGE_SIZE)
      return rows;
  }
  throw new Error(
    `fetchAllPages: exceeded ${maxPages} pages without reaching a short page`
  );
}
