import { describe, it, expect } from 'vitest';
import {
  navPosition,
  advanceAfterSettle,
  dayBacklogOrder,
} from './taskNavigation';

describe('navPosition', () => {
  it('finds the middle item', () => {
    expect(navPosition(['a', 'b', 'c'], 'b')).toEqual({
      index: 2,
      total: 3,
      prevId: 'a',
      nextId: 'c',
    });
  });

  it('has no prev at the first item', () => {
    expect(navPosition(['a', 'b', 'c'], 'a')).toEqual({
      index: 1,
      total: 3,
      prevId: null,
      nextId: 'b',
    });
  });

  it('has no next at the last item', () => {
    expect(navPosition(['a', 'b', 'c'], 'c')).toEqual({
      index: 3,
      total: 3,
      prevId: 'b',
      nextId: null,
    });
  });

  it('reports a 1-item list with no neighbors', () => {
    expect(navPosition(['a'], 'a')).toEqual({
      index: 1,
      total: 1,
      prevId: null,
      nextId: null,
    });
  });

  it('reports index 0 when the current id is missing from the list', () => {
    expect(navPosition(['a', 'b'], 'z')).toEqual({
      index: 0,
      total: 2,
      prevId: null,
      nextId: null,
    });
  });

  it('reports total 0 for an empty list', () => {
    expect(navPosition([], 'a')).toEqual({
      index: 0,
      total: 0,
      prevId: null,
      nextId: null,
    });
  });
});

describe('advanceAfterSettle', () => {
  it('advances to the next alive id', () => {
    const ids = ['a', 'b', 'c'];
    expect(advanceAfterSettle(ids, 'b', new Set(['a', 'c']))).toBe('c');
  });

  it('falls back to the previous alive id when nothing alive follows', () => {
    const ids = ['a', 'b', 'c'];
    expect(advanceAfterSettle(ids, 'c', new Set(['a', 'b']))).toBe('b');
  });

  it('skips over ids already removed (e.g. done earlier in the same batch)', () => {
    const ids = ['a', 'b', 'c', 'd'];
    // b was already removed from the alive set before this call
    expect(advanceAfterSettle(ids, 'c', new Set(['a', 'd']))).toBe('d');
  });

  it('returns null when nothing alive remains', () => {
    const ids = ['a', 'b'];
    expect(advanceAfterSettle(ids, 'a', new Set())).toBeNull();
  });

  it('returns null for a 1-item list', () => {
    expect(advanceAfterSettle(['a'], 'a', new Set())).toBeNull();
  });

  it('returns null when the current id is missing from the list', () => {
    expect(advanceAfterSettle(['a', 'b'], 'z', new Set(['a', 'b']))).toBeNull();
  });
});

describe('dayBacklogOrder', () => {
  it('puts today-marked ids first, then the rest of the backlog', () => {
    expect(dayBacklogOrder(['m1', 'm2'], ['b1', 'm1', 'b2'])).toEqual([
      'm1',
      'm2',
      'b1',
      'b2',
    ]);
  });

  it('handles an empty today list', () => {
    expect(dayBacklogOrder([], ['b1', 'b2'])).toEqual(['b1', 'b2']);
  });

  it('handles an empty backlog', () => {
    expect(dayBacklogOrder(['m1'], [])).toEqual(['m1']);
  });
});
