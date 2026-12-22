// Pure resolution for a numeric-settings draft field (src/pages/PlacesPage.tsx's
// useNumericSettingDraft): given what's typed, the field's clamp, and what's
// already committed, decides the value to snap the input to and whether a
// write is actually needed.
export interface ResolvedNumericDraft {
  next: number;
  shouldCommit: boolean;
}

export function resolveNumericDraft(
  draft: string,
  clamp: (n: number) => number,
  committed: number
): ResolvedNumericDraft {
  // Both travel_settings numerics are integer columns: a fraction would be a
  // rejected write, so truncate before clamping.
  const next = clamp(Math.trunc(Number(draft) || 0));
  return { next, shouldCommit: next !== committed };
}
