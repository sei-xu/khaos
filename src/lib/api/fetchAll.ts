const PAGE_SIZE = 1000;
// Pure insurance against a backend that never returns an empty page — never
// the normal stop rule, which is the empty page below. 100 pages = 100k rows.
const MAX_PAGES = 100;

type PageResult<T> = {
  data: T[] | null;
  error: unknown;
};

// Supabase/PostgREST caps a response at `db-max-rows` (1000 by default) even
// without an explicit .limit(), so a plain .select('*') on a table that grows
// past that silently truncates.
//
// This reads the whole set with *keyset* pagination: each page asks for the
// rows whose cursor is greater than the last one read, never for an offset
// window. That matters because offsets are recomputed by the database on
// every request — an insert or delete landing between two pages shifts every
// later row one place, and the row on the boundary is then read twice or
// skipped entirely. With a cursor the page boundary is a value stored in the
// data, so concurrent writes in the stretch already read cannot move it.
//
// `makePage` must filter on `> after` (when `after` isn't null), .order() by
// the same column ascending, and .limit(size). That column has to be unique
// (a single-column primary key): with a non-unique cursor, `> after` would
// skip the rows sharing the boundary value.
//
// The loop stops on an *empty* page, not on a short one. A short page is
// ambiguous — it can mean end of data, or `db-max-rows` lowered below
// PAGE_SIZE — and with a cursor there is no reason to guess: asking once more
// costs one small request and can never lose a row, whereas guessing wrong
// brings back exactly the silent truncation this helper exists to prevent.
// The price is one empty request at the end of each full read.
export async function fetchAllByCursor<T>(
  makePage: (after: string | null, size: number) => Promise<PageResult<T>>,
  cursorOf: (row: T) => string
): Promise<T[]> {
  const rows: T[] = [];
  let after: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await makePage(after, PAGE_SIZE);
    if (error) throw error;
    const batch = data ?? [];
    if (batch.length === 0) return rows;
    rows.push(...batch);
    after = cursorOf(batch[batch.length - 1]);
  }
  throw new Error(
    `fetchAllByCursor: stopped after ${MAX_PAGES} pages without an empty page`
  );
}

// Guard for the reads that stay unpaginated because they sit far below
// `db-max-rows`: asks for the exact row count alongside the rows and fails
// loudly if the response came back short. Cheaper than paginating, and turns
// "the table quietly crossed 1000" into an error instead of missing rows.
export function assertNotTruncated<T>(
  label: string,
  rows: T[],
  count: number | null | undefined
): T[] {
  if (typeof count === 'number' && rows.length < count) {
    throw new Error(
      `${label}: got ${rows.length} of ${count} rows — this table crossed ` +
        `PostgREST's row cap and the read needs keyset pagination ` +
        `(see fetchAllByCursor)`
    );
  }
  return rows;
}
