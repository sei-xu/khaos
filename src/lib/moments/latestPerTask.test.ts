import { describe, it, expect } from 'vitest';
import { latestMomentPerTask } from './latestPerTask';

const row = (id: string, task_id: string, created_at: string) => ({
  id,
  task_id,
  created_at,
});

describe('latestMomentPerTask', () => {
  it('keeps the most recent moment per task regardless of arrival order', () => {
    // Deliberately shuffled: keyset pagination orders by id, not created_at.
    const rows = [
      row('b', 't1', '2026-12-20T10:00:00+00:00'),
      row('a', 't1', '2026-12-24T10:00:00+00:00'),
      row('c', 't2', '2026-12-01T10:00:00+00:00'),
      row('d', 't1', '2026-12-22T10:00:00+00:00'),
    ];
    const latest = latestMomentPerTask(rows);
    expect(latest.get('t1')?.id).toBe('a');
    expect(latest.get('t2')?.id).toBe('c');
    expect(latest.size).toBe(2);
  });

  it('breaks a tie on the same instant by highest id, as the old server-side order did', () => {
    const rows = [
      row('a', 't1', '2026-12-24T10:00:00+00:00'),
      row('z', 't1', '2026-12-24T10:00:00+00:00'),
      row('m', 't1', '2026-12-24T10:00:00+00:00'),
    ];
    expect(latestMomentPerTask(rows).get('t1')?.id).toBe('z');
    // Same rows, reversed: the winner must not depend on arrival order.
    expect(latestMomentPerTask([...rows].reverse()).get('t1')?.id).toBe('z');
  });

  it('compares instants, not strings, across differing fractional seconds', () => {
    // Postgres omits trailing zeros, so the same instant can arrive with and
    // without a fractional part and a raw string compare would misorder these.
    const rows = [
      row('a', 't1', '2026-12-24T10:00:00.5+00:00'),
      row('b', 't1', '2026-12-24T10:00:01+00:00'),
    ];
    expect(latestMomentPerTask(rows).get('t1')?.id).toBe('b');
  });

  it('never lets an unparsable timestamp win over a real one', () => {
    const rows = [
      row('a', 't1', '2026-12-24T10:00:00+00:00'),
      row('b', 't1', 'not a date'),
    ];
    expect(latestMomentPerTask(rows).get('t1')?.id).toBe('a');
    expect(latestMomentPerTask([...rows].reverse()).get('t1')?.id).toBe('a');
  });

  it('returns an empty map for no rows', () => {
    expect(latestMomentPerTask([]).size).toBe(0);
  });
});
