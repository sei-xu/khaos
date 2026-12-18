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
  const next = clamp(Number(draft) || 0);
  return { next, shouldCommit: next !== committed };
}
