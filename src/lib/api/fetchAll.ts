const PAGE_SIZE = 1000;
const MAX_PAGES = 50; // hard cap: 50k rows, so a misbehaving backend can't loop forever

type PageResult<T> = { data: T[] | null; error: unknown };

// Supabase/PostgREST caps a response at `db-max-rows` (1000 by default) even
// without an explicit .limit(), so a plain .select('*') on a table that grows
// past that silently truncates. This walks the table in PAGE_SIZE windows via
// .range() until a short page signals the end. The query built by makePage
// must carry a stable .order(), or rows can repeat or be skipped across pages.
export async function fetchAllPages<T>(
  makePage: (from: number, to: number) => Promise<PageResult<T>>,
  maxPages: number = MAX_PAGES
): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 0; page < maxPages; page++) {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await makePage(from, to);
    if (error) throw error;
    const batch = data ?? [];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) return rows;
  }
  throw new Error(`fetchAllPages: exceeded ${maxPages} pages without reaching a short page`);
}
