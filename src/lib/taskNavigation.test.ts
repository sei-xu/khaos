import { describe, it, expect } from 'vitest';
import {
  navPosition,
  advanceAfterSettle,
  aliveNavIds,
  liveNavIds,
  dayBacklogOrder,
} from './taskNavigation';
import { OPEN_STATUSES, STATUSES } from './constants';
import type { Status, Task } from './types';

const task = (id: string, status: Status, deleted_at: string | null = null) =>
  ({ id, status, deleted_at }) as Task;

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

describe('aliveNavIds', () => {
  const tasks = [
    task('a', 'done'),
    task('b', 'done'),
    task('c', 'cancelled'),
    task('d', 'todo'),
  ];

  it('keeps settled tasks when the list shows every status', () => {
    expect(aliveNavIds(tasks, 'a', STATUSES)).toEqual(new Set(['b', 'c', 'd']));
  });

  it('advances within a Done column after cancelling one of its tasks', () => {
    const moved = [task('a', 'cancelled'), task('b', 'done')];
    const alive = aliveNavIds(moved, 'a', ['done']);
    expect(advanceAfterSettle(['a', 'b'], 'a', alive)).toBe('b');
  });

  it('closes instead of reopening tasks settled out of an open list', () => {
    const alive = aliveNavIds(
      [task('a', 'done'), task('b', 'done'), task('c', 'todo')],
      'c',
      OPEN_STATUSES
    );
    expect(advanceAfterSettle(['a', 'b', 'c'], 'c', alive)).toBeNull();
  });

  it('never includes the current or a deleted task', () => {
    const withDeleted = [
      task('a', 'todo'),
      task('b', 'todo', '2026-12-01T00:00:00Z'),
    ];
    expect(aliveNavIds(withDeleted, 'a', STATUSES)).toEqual(new Set());
  });
});

describe('liveNavIds', () => {
  const navPosFor = (current: string, tasks: Task[]) =>
    navPosition(
      liveNavIds(
        ['a', 'b', 'c'],
        current,
        aliveNavIds(tasks, current, OPEN_STATUSES)
      ),
      current
    );

  it('does not step back onto a task settled out of the list', () => {
    const tasks = [task('a', 'done'), task('b', 'todo'), task('c', 'todo')];
    expect(navPosFor('b', tasks)).toEqual({
      index: 1,
      total: 2,
      prevId: null,
      nextId: 'c',
    });
  });

  it('skips settled and deleted neighbors, and unknown ids', () => {
    const tasks = [
      task('a', 'todo'),
      task('b', 'todo', '2026-12-01T00:00:00Z'),
      task('c', 'todo'),
    ];
    expect(navPosFor('a', tasks).nextId).toBe('c');
    expect(navPosFor('c', [task('c', 'todo')])).toEqual({
      index: 1,
      total: 1,
      prevId: null,
      nextId: null,
    });
  });

  it('keeps the current task in place when it is itself settled', () => {
    const tasks = [task('a', 'todo'), task('b', 'done'), task('c', 'todo')];
    expect(navPosFor('b', tasks)).toEqual({
      index: 2,
      total: 3,
      prevId: 'a',
      nextId: 'c',
    });
  });

  it('keeps settled tasks for a list that shows them', () => {
    const alive = aliveNavIds(
      [task('a', 'done'), task('b', 'done')],
      'b',
      STATUSES
    );
    expect(liveNavIds(['a', 'b'], 'b', alive)).toEqual(['a', 'b']);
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
