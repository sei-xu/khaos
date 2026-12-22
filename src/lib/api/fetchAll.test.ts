import { describe, it, expect } from 'vitest';
import { fetchAllPages } from './fetchAll';

type Row = { id: number };

function fakeSource(rows: Row[], errorOnPageIndex?: number) {
  let calls = 0;
  const ranges: Array<[number, number]> = [];
  const makePage = async (from: number, to: number, withCount: boolean) => {
    const pageIndex = calls;
    calls += 1;
    ranges.push([from, to]);
    if (errorOnPageIndex !== undefined && pageIndex === errorOnPageIndex) {
      return { data: null, error: new Error('boom') };
    }
    return {
      data: rows.slice(from, to + 1),
      error: null,
      count: withCount ? rows.length : undefined,
    };
  };
  return { makePage, ranges, callCount: () => calls };
}

describe('fetchAllPages', () => {
  it('returns all rows in one request when the result is shorter than a page', async () => {
    const rows = Array.from({ length: 300 }, (_, i) => ({ id: i }));
    const { makePage, callCount } = fakeSource(rows);
    const result = await fetchAllPages(makePage);
    expect(result).toEqual(rows);
    expect(callCount()).toBe(1);
  });

  it('pages through results past the 1000-row limit, in order', async () => {
    const rows = Array.from({ length: 1060 }, (_, i) => ({ id: i }));
    const { makePage, ranges, callCount } = fakeSource(rows);
    const result = await fetchAllPages(makePage);
    expect(result).toEqual(rows);
    expect(callCount()).toBe(2);
    expect(ranges).toEqual([
      [0, 999],
      [1000, 1999],
    ]);
  });

  it('stops without an extra empty page when the count is an exact multiple of 1000', async () => {
    const rows = Array.from({ length: 2000 }, (_, i) => ({ id: i }));
    const { makePage, callCount } = fakeSource(rows);
    const result = await fetchAllPages(makePage);
    expect(result).toEqual(rows);
    expect(result.length).toBe(2000);
    expect(callCount()).toBe(2);
  });

  it('fails loudly instead of silently truncating when db-max-rows shrinks below PAGE_SIZE', async () => {
    // Simulates `db-max-rows` having been lowered below PAGE_SIZE server-side:
    // every page comes back capped at 500 rows even though 1000 were
    // requested. Before this fix, a short page (500 < 1000) was read as "end
    // of data" and the caller silently got back only the first 500 rows.
    // With the count known from page 1, the loop instead keeps requesting
    // more (the capped backend can never actually deliver the remaining
    // rows at these offsets) until it hits the page cap and throws — a loud
    // failure instead of a silent, partial result.
    const total = 1500;
    const cap = 500;
    const makePage = async (from: number, to: number, withCount: boolean) => {
      const sliceEnd = Math.min(to + 1, from + cap, total);
      const data = Array.from(
        { length: Math.max(0, sliceEnd - from) },
        (_, i) => ({
          id: from + i,
        })
      );
      return { data, error: null, count: withCount ? total : undefined };
    };
    await expect(fetchAllPages(makePage)).rejects.toThrow(/exceeded/i);
  });

  it('propagates an error from a later page instead of returning partial results', async () => {
    const rows = Array.from({ length: 1060 }, (_, i) => ({ id: i }));
    const { makePage } = fakeSource(rows, 1);
    await expect(fetchAllPages(makePage)).rejects.toThrow('boom');
  });

  it('stops at the page cap instead of looping forever on an endless source with no count', async () => {
    // Every page comes back full (1000 rows) and no count is reported, so
    // without a cap this would never terminate.
    const infiniteMakePage = async (from: number, to: number) => {
      const size = to - from + 1;
      return {
        data: Array.from({ length: size }, (_, i) => ({ id: from + i })),
        error: null,
      };
    };
    await expect(fetchAllPages(infiniteMakePage, 5)).rejects.toThrow(/page/i);
  });
});
