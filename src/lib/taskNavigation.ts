// Shared navigation logic for TaskDetailModal's previous/next controls.
// A "nav" is the ordered list of task ids the modal was opened from (the
// list/board/backlog the user was looking at) — see TaskDetailModal and
// the various container components that attach it to onOpenTask.
import type { Id, Status, Task } from './types';

export interface TaskNav {
  label: string;
  ids: Id[];
  // Statuses the origin list keeps on screen: a task settled into one of
  // them is still a valid auto-advance target (Done column, "all" filter),
  // one settled out of them isn't.
  statuses: Status[];
}

export interface NavPosition {
  // 1-based position of the current task in `ids`, 0 when it isn't there.
  index: number;
  total: number;
  prevId: Id | null;
  nextId: Id | null;
}

export function navPosition(ids: Id[], currentId: Id): NavPosition {
  const index = ids.indexOf(currentId);
  if (index === -1) {
    return { index: 0, total: ids.length, prevId: null, nextId: null };
  }
  return {
    index: index + 1,
    total: ids.length,
    prevId: index > 0 ? ids[index - 1] : null,
    nextId: index < ids.length - 1 ? ids[index + 1] : null,
  };
}

// Ids still shown by a list that displays `statuses`, minus the task being
// left. Read from the live tasks, not from the nav snapshot, so tasks that
// were deleted or moved out of the list since it was opened don't count.
export function aliveNavIds(
  tasks: Task[],
  currentId: Id,
  statuses: Status[]
): Set<Id> {
  return new Set(
    tasks
      .filter(
        (t) =>
          t.id !== currentId &&
          t.deleted_at === null &&
          statuses.includes(t.status)
      )
      .map((t) => t.id)
  );
}

// The nav snapshot narrowed to what the origin list still shows. The current
// task stays even when it's settled, so it keeps its place for the arrows
// and the `n/total` indicator.
export function liveNavIds(ids: Id[], currentId: Id, aliveIds: Set<Id>): Id[] {
  return ids.filter((id) => id === currentId || aliveIds.has(id));
}

// Picks where to go after `currentId` leaves the list (done/cancelled/
// deleted): the next id that's still alive, else the nearest alive id
// before it, else null — nothing left to show, so the caller should close
// the modal instead of navigating.
export function advanceAfterSettle(
  ids: Id[],
  currentId: Id,
  aliveIds: Set<Id>
): Id | null {
  const index = ids.indexOf(currentId);
  if (index === -1) return null;
  for (let i = index + 1; i < ids.length; i++) {
    if (aliveIds.has(ids[i])) return ids[i];
  }
  for (let i = index - 1; i >= 0; i--) {
    if (aliveIds.has(ids[i])) return ids[i];
  }
  return null;
}

// Fallback order for when the modal has no list-origin nav (opened by a
// direct URL/reload, or from QuickAddBar's own just-created preview):
// today's marked tasks first, then the rest of the open backlog queue.
export function dayBacklogOrder(todayIds: Id[], backlogIds: Id[]): Id[] {
  const seen = new Set(todayIds);
  return [...todayIds, ...backlogIds.filter((id) => !seen.has(id))];
}
