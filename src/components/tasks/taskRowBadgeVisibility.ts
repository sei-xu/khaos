import type { BadgeKind } from '../../lib/taskBadges';

// Container-query classes for badges that hide under width pressure. Below
// TaskRow's own `@md` breakpoint the row stacks into two lines (name above,
// badges below — see TaskRow.tsx's `@md:flex-row`), so there's no
// competition with the name and nothing should hide there. estimate is the
// only badge whose own threshold falls past `@md`, so it's the only one that
// keeps real conditional hiding; every other badge renders unconditionally.
// Tailwind v4's container scale puts `@md` at 28rem (448px) and `@lg` at
// 32rem (512px) — not 64rem, which is `@5xl` — so `@md:hidden @lg:inline-flex`
// hides the estimate only in the 448–512px container-width band, not across
// the whole desktop range.
export const HIDE_UNTIL_CONTAINER: Partial<Record<BadgeKind, string>> = {
  estimate: 'inline-flex @md:hidden @lg:inline-flex',
};
