import { describe, it, expect } from 'vitest';
import { DISCARD_ORDER } from '../../lib/taskBadges';
import { DISCARDABLE_KINDS, HIDE_UNTIL_CONTAINER } from './taskRowBadgeVisibility';

describe('HIDE_UNTIL_CONTAINER', () => {
  it('stays in sync with taskBadges.ts DISCARD_ORDER', () => {
    const expectedOrder = DISCARD_ORDER.filter(
      (kind) => kind !== 'priority' && kind !== 'due'
    );
    expect(DISCARDABLE_KINDS).toEqual(expectedOrder);
    expect(Object.keys(HIDE_UNTIL_CONTAINER)).toEqual(expectedOrder);
  });

  it('never defines an entry for priority or due, which render unconditionally', () => {
    expect(HIDE_UNTIL_CONTAINER.priority).toBeUndefined();
    expect(HIDE_UNTIL_CONTAINER.due).toBeUndefined();
  });
});
