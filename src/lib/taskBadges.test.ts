import { describe, it, expect } from 'vitest';
import {
  presentBadges,
  isCancelledName,
  type TaskBadgeData,
} from './taskBadges';

function data(overrides: Partial<TaskBadgeData> = {}): TaskBadgeData {
  return {
    priority: 'medium',
    estimateMinutes: null,
    seqBefore: 0,
    seqAfter: 0,
    target: null,
    scheduledAt: null,
    due: null,
    ...overrides,
  };
}

describe('presentBadges', () => {
  it('returns no badges when every field is null/zero', () => {
    expect(presentBadges(data({ priority: null }), 'row')).toEqual([]);
  });

  it('includes exactly the kinds backed by a real value, in canonical order', () => {
    const badges = presentBadges(
      data({
        priority: 'high',
        estimateMinutes: 30,
        seqBefore: 2,
        seqAfter: 0,
        target: '["2026-08-01 00:00:00+00",)',
        scheduledAt: '2026-08-01T10:00:00Z',
        due: '2026-08-02T00:00:00Z',
      }),
      'row'
    );
    expect(badges.map((b) => b.kind)).toEqual([
      'priority',
      'estimate',
      'seqBefore',
      'target',
      'scheduled',
      'due',
    ]);
  });

  it('carries the count for sequence badges', () => {
    const badges = presentBadges(data({ seqBefore: 3, seqAfter: 5 }), 'row');
    expect(badges.find((b) => b.kind === 'seqBefore')?.count).toBe(3);
    expect(badges.find((b) => b.kind === 'seqAfter')?.count).toBe(5);
  });
});

describe('isCancelledName', () => {
  it('is true only for cancelled status', () => {
    expect(isCancelledName('cancelled')).toBe(true);
    expect(isCancelledName('done')).toBe(false);
    expect(isCancelledName('todo')).toBe(false);
    expect(isCancelledName(null)).toBe(false);
  });
});
