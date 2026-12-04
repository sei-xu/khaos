// Pure logic deciding which badges a task-name renderer shows, and in what
// order they give up space to the name when the container is too narrow for
// all of them. Kept free of JSX so it's testable without jsdom (see
// CLAUDE.md — this repo only has vitest-in-node, no @testing-library) and so
// every renderer (TaskRow, BacklogRow, cards, the chat chip, …) decides
// badges the same way instead of each hand-rolling its own truncation rule.
import type { Priority, Status } from './types';

export type Density = 'row';

export type BadgeKind =
  | 'priority'
  | 'estimate'
  | 'seqBefore'
  | 'seqAfter'
  | 'target'
  | 'scheduled'
  | 'due';

export interface BadgeDescriptor {
  kind: BadgeKind;
  // seqBefore/seqAfter: how many tasks; estimate: minutes.
  count?: number;
}

export interface TaskBadgeData {
  priority: Priority | null;
  estimateMinutes: number | null;
  seqBefore: number;
  seqAfter: number;
  target: string | null;
  scheduledAt: string | Date | null;
  due: string | null;
}

const CANONICAL_ORDER: BadgeKind[] = [
  'priority',
  'estimate',
  'seqBefore',
  'seqAfter',
  'target',
  'scheduled',
  'due',
];

// Discard order under width pressure: estimate and the sequence counters go
// first (least load-bearing — they're conveniences, not identity), then
// scheduled, then target; status (handled separately by the caller, next to
// the name)/priority/due stay until the very end.
export const DISCARD_ORDER: BadgeKind[] = [
  'estimate',
  'seqBefore',
  'seqAfter',
  'scheduled',
  'target',
  'priority',
  'due',
];

const DENSITY_KINDS: Record<Density, ReadonlySet<BadgeKind>> = {
  row: new Set(CANONICAL_ORDER),
};

function buildDescriptor(
  data: TaskBadgeData,
  kind: BadgeKind
): BadgeDescriptor | null {
  switch (kind) {
    case 'priority':
      return data.priority ? { kind } : null;
    case 'estimate':
      return data.estimateMinutes
        ? { kind, count: data.estimateMinutes }
        : null;
    case 'seqBefore':
      return data.seqBefore ? { kind, count: data.seqBefore } : null;
    case 'seqAfter':
      return data.seqAfter ? { kind, count: data.seqAfter } : null;
    case 'target':
      return data.target ? { kind } : null;
    case 'scheduled':
      return data.scheduledAt ? { kind } : null;
    case 'due':
      return data.due ? { kind } : null;
  }
}

// Every badge a task actually has data for, in canonical display order,
// restricted to the ones a given density ever shows at all.
export function presentBadges(
  data: TaskBadgeData,
  density: Density
): BadgeDescriptor[] {
  const allowed = DENSITY_KINDS[density];
  const result: BadgeDescriptor[] = [];
  for (const kind of CANONICAL_ORDER) {
    if (!allowed.has(kind)) continue;
    const descriptor = buildDescriptor(data, kind);
    if (descriptor) result.push(descriptor);
  }
  return result;
}

// Whether a task's name should render struck through — the one status-driven
// decision every TaskName consumer needs, pulled out so it's covered by the
// same pure-logic tests as the badge discard order above.
export function isCancelledName(status: Status | null | undefined): boolean {
  return status === 'cancelled';
}
