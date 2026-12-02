import type { BadgeKind } from '../../lib/taskBadges';

// Container-query classes for badges that hide under width pressure. Below
// TaskRow's own `@md` breakpoint the row stacks into two lines (name above,
// badges below — see TaskRow.tsx's `@md:flex-row`), so there's no
// competition with the name and nothing should hide there. estimate is the
// only badge whose own threshold falls past `@md`, so it's the only one that
// keeps real conditional hiding; every other badge renders unconditionally.
export const HIDE_UNTIL_CONTAINER: Partial<Record<BadgeKind, string>> = {
  estimate: 'inline-flex @md:hidden @lg:inline-flex',
};
