import { describe, it, expect } from 'vitest';
import { assertNotTruncated, fetchAllByCursor } from './fetchAll';

type Row = { id: string };

// Ids are zero-padded so string ordering matches numeric ordering, the same
// property a uuid primary key gives us: a total, stable order.
const makeRows = (n: number, offset = 0): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    id: String(i + offset).padStart(6, '0'),
  }));

// A backend that honours `limit` and answers keyset queries. `cap` simulates
// `db-max-rows` truncating every response to fewer rows than were asked for.
function fakeSource(rows: Row[], opts: { cap?: number } = {}) {
  const afters: Array<string | null> = [];
  const makePage = async (after: string | null, size: number) => {
    afters.push(after);
    const start = after === null ? 0 : rows.findIndex((r) => r.id > after);
    if (start === -1) return { data: [], error: null };
    const limit = Math.min(size, opts.cap ?? size);
    return { data: rows.slice(start, start + limit), error: null };
  };
  return { makePage, afters, callCount: () => afters.length };
}

const cursorOf = (row: Row) => row.id;

describe('fetchAllByCursor', () => {
  it('returns every row of a set smaller than one page', async () => {
    const rows = makeRows(300);
    const { makePage, callCount } = fakeSource(rows);
    expect(await fetchAllByCursor(makePage, cursorOf)).toEqual(rows);
    // One page of 300 plus the empty page that confirms the end.
    expect(callCount()).toBe(2);
  });

  it('pages past the 1000-row cap, in order, carrying the cursor forward', async () => {
    const rows = makeRows(1060);
    const { makePage, afters } = fakeSource(rows);
    const result = await fetchAllByCursor(makePage, cursorOf);
    expect(result).toEqual(rows);
    // Each page asks for what comes after the last id of the previous one.
    expect(afters).toEqual([null, rows[999].id, rows[1059].id]);
  });

  it('does not duplicate or drop a row when the total is an exact multiple of the page size', async () => {
    const rows = makeRows(2000);
    const { makePage, callCount } = fakeSource(rows);
    const result = await fetchAllByCursor(makePage, cursorOf);
    expect(result).toEqual(rows);
    expect(new Set(result.map((r) => r.id)).size).toBe(2000);
    expect(callCount()).toBe(3);
  });

  it('still reads everything when db-max-rows is lower than the page size', async () => {
    // The case that broke the offset version: every response comes back
    // capped at 500 rows even though 1000 were requested. With a cursor the
    // next page simply resumes where this one ended, so a lowered
    // `db-max-rows` costs extra requests and loses nothing.
    const rows = makeRows(1500);
    const { makePage, callCount } = fakeSource(rows, { cap: 500 });
    expect(await fetchAllByCursor(makePage, cursorOf)).toEqual(rows);
    expect(callCount()).toBe(4);
  });

  it('skips nothing when rows are inserted behind the cursor mid-read', async () => {
    // An insert landing in the stretch already read shifts every offset by
    // one — the silent row loss this helper replaced. The cursor ignores it.
    const rows = makeRows(1060);
    let inserted = false;
    const makePage = async (after: string | null, size: number) => {
      if (after !== null && !inserted) {
        inserted = true;
        rows.splice(10, 0, { id: '000010b' });
      }
      const start = after === null ? 0 : rows.findIndex((r) => r.id > after);
      if (start === -1) return { data: [], error: null };
      return { data: rows.slice(start, start + size), error: null };
    };
    const result = await fetchAllByCursor(makePage, cursorOf);
    // The row inserted behind the cursor isn't in this read (the next
    // refetch brings it), but no row that was ever past the cursor is lost.
    expect(result).toHaveLength(1060);
    expect(result.map((r) => r.id)).toEqual(
      rows.filter((r) => r.id !== '000010b').map((r) => r.id)
    );
  });

  it('propagates an error from a later page instead of returning partial results', async () => {
    const rows = makeRows(1060);
    const makePage = async (after: string | null, size: number) => {
      if (after !== null) return { data: null, error: new Error('boom') };
      return { data: rows.slice(0, size), error: null };
    };
    await expect(fetchAllByCursor(makePage, cursorOf)).rejects.toThrow('boom');
  });

  it('stops at the page cap instead of looping forever on an endless source', async () => {
    // A backend that never returns an empty page: always hands back a full
    // page of fresh ids, so the cursor keeps advancing and the normal stop
    // rule never fires.
    let n = 0;
    const endless = async (_after: string | null, size: number) => {
      const data = makeRows(size, n);
      n += size;
      return { data, error: null };
    };
    await expect(fetchAllByCursor(endless, cursorOf)).rejects.toThrow(
      /100 pages/
    );
  });
});

describe('assertNotTruncated', () => {
  it('passes the rows through when the response is complete', () => {
    const rows = makeRows(287);
    expect(assertNotTruncated('x', rows, 287)).toBe(rows);
  });

  it('throws when the response came back short of the reported count', () => {
    expect(() =>
      assertNotTruncated('tasksSequenceApi.list', makeRows(1000), 1001)
    ).toThrow(/tasksSequenceApi.list: got 1000 of 1001 rows/);
  });

  it('passes through when no count was reported', () => {
    const rows = makeRows(3);
    expect(assertNotTruncated('x', rows, null)).toBe(rows);
    expect(assertNotTruncated('x', rows, undefined)).toBe(rows);
  });
});
