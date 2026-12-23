import { describe, expect, it } from 'vitest';
import { resolveNumericDraft } from './numericSettingDraft';

const clampNonNegative = (n: number) => Math.max(0, n);
const clampPercent = (n: number) => Math.min(100, Math.max(0, n));

describe('resolveNumericDraft', () => {
  it('commits a real edit', () => {
    expect(resolveNumericDraft('20', clampNonNegative, 10)).toEqual({
      next: 20,
      shouldCommit: true,
    });
  });

  it('skips the commit when the draft resolves back to the committed value', () => {
    expect(resolveNumericDraft('10', clampNonNegative, 10)).toEqual({
      next: 10,
      shouldCommit: false,
    });
  });

  it('clamps a value above the range and still skips when it matches committed', () => {
    expect(resolveNumericDraft('150', clampPercent, 100)).toEqual({
      next: 100,
      shouldCommit: false,
    });
  });

  it('clamps a negative value up to 0', () => {
    expect(resolveNumericDraft('-5', clampNonNegative, 0)).toEqual({
      next: 0,
      shouldCommit: false,
    });
  });

  it('truncates a fraction, since the columns are integers', () => {
    expect(resolveNumericDraft('10.6', clampNonNegative, 0)).toEqual({
      next: 10,
      shouldCommit: true,
    });
  });

  it('skips the commit when a fraction truncates to the committed value', () => {
    expect(resolveNumericDraft('50.5', clampPercent, 50)).toEqual({
      next: 50,
      shouldCommit: false,
    });
  });

  it('treats an unparseable draft as 0', () => {
    expect(resolveNumericDraft('abc', clampNonNegative, 0)).toEqual({
      next: 0,
      shouldCommit: false,
    });
  });

  it('commits when an unparseable draft resolves away from the committed value', () => {
    expect(resolveNumericDraft('abc', clampNonNegative, 10)).toEqual({
      next: 0,
      shouldCommit: true,
    });
  });
});
