import clsx from 'clsx';
import { isCancelledName } from '../../lib/taskBadges';
import type { Status } from '../../lib/types';

interface TaskNameProps {
  name: string;
  status?: Status | null;
  // 1 (default): single-line truncation — dense rows. 2: up to two lines
  // before clamping — cards/pills with vertical room to spare. 0: no
  // truncation or clamp at all — columns that scroll vertically, where the
  // name should always read in full.
  lines?: 0 | 1 | 2;
  className?: string;
  // Tooltip text; defaults to the full name. Pass a different string when
  // the caller already has a more useful tooltip to show (e.g. a reason the
  // row is dimmed), or `false` to suppress it entirely.
  title?: string | false;
}

// The one task-name renderer in the app. Always carries the full name as a
// tooltip (`title`) so a clamped/truncated name is never unrecoverable, and
// always reserves `min-w-0 flex-1` so a parent flex row can actually give it
// the room the badge cluster doesn't claim — see src/lib/taskBadges.ts for
// how that cluster decides what to give up first.
export default function TaskName({
  name,
  status,
  lines = 1,
  className,
  title = name,
}: TaskNameProps) {
  return (
    <span
      title={title || undefined}
      className={clsx(
        'min-w-0 flex-1',
        lines === 0 && 'block',
        lines === 1 && 'truncate',
        lines === 2 && 'line-clamp-2',
        isCancelledName(status) && 'line-through',
        className
      )}
    >
      {name}
    </span>
  );
}
