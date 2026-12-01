import { DISCARD_ORDER } from '../../lib/taskBadges';
import type { BadgeKind } from '../../lib/taskBadges';

// Container-query classes implementing src/lib/taskBadges.ts's tested
// DISCARD_ORDER as real CSS, one entry per discardable kind (excluding
// priority/due, which taskBadges.ts never discards and which render
// unconditionally in TaskRowBadges.tsx). The order is DISCARD_ORDER itself,
// mapped to breakpoints @2xs…@lg in reverse: the kind dropped first (least
// load-bearing) needs the most room to show (@lg), the kind dropped last
// needs the least (@2xs) — so the two lists can't silently diverge (see the
// sync test in taskRowBadgeVisibility.test.ts).
//
// Below TaskRow's own `@md` breakpoint the row stacks into two lines (name
// above, badges below — see TaskRow.tsx's `@md:flex-row`), so there's no
// competition with the name and nothing should hide there. That only
// matters for the one entry whose own breakpoint is past `@md` (estimate,
// @lg): it alone keeps real conditional hiding, gated to kick in starting
// at `@md`. Every other entry's own threshold already falls at or below
// `@md`, so by the time the row leaves the stacked layout it has already
// passed its threshold — it stays visible unconditionally instead. Classes
// are still written out literally (even though picked by index) so
// Tailwind's build-time scanner can see them as text.
const CONTAINER_HIDE_CLASSES = [
  'inline-flex @md:hidden @lg:inline-flex',
  'inline-flex',
  'inline-flex',
  'inline-flex',
  'inline-flex',
] as const;

export const DISCARDABLE_KINDS = DISCARD_ORDER.filter(
  (kind): kind is Exclude<BadgeKind, 'priority' | 'due'> =>
    kind !== 'priority' && kind !== 'due'
);

export const HIDE_UNTIL_CONTAINER: Record<string, string> =
  Object.fromEntries(
    DISCARDABLE_KINDS.map((kind, i) => [kind, CONTAINER_HIDE_CLASSES[i]])
  );
