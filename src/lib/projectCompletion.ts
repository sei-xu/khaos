import type { Status } from './types';

// Only `done` means the project is finished — `cancelled`/`paused` leave it
// as the active context, so only `done` should navigate the user away from
// the project detail page.
export function shouldLeaveProjectOnStatus(
  status: Status | null | undefined
): boolean {
  return status === 'done';
}
