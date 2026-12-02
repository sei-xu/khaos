import { describe, it, expect } from 'vitest';
import { shouldLeaveProjectOnStatus } from './projectCompletion';
import { STATUSES } from './constants';

describe('shouldLeaveProjectOnStatus', () => {
  it('is true only for done', () => {
    for (const status of STATUSES) {
      expect(shouldLeaveProjectOnStatus(status)).toBe(status === 'done');
    }
  });

  it('is false for null/undefined', () => {
    expect(shouldLeaveProjectOnStatus(null)).toBe(false);
    expect(shouldLeaveProjectOnStatus(undefined)).toBe(false);
  });
});
