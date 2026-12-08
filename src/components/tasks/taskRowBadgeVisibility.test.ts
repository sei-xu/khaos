import { describe, it, expect } from 'vitest';
import { HIDE_UNTIL_CONTAINER } from './taskRowBadgeVisibility';

describe('HIDE_UNTIL_CONTAINER', () => {
  it('never defines an entry for priority or due, which render unconditionally', () => {
    expect(HIDE_UNTIL_CONTAINER.priority).toBeUndefined();
    expect(HIDE_UNTIL_CONTAINER.due).toBeUndefined();
  });
});
