// Classifies the hidden-instruction prefixes useChatAgent.ts/khaos.ts
// prepend to a user-role turn — [Temporal Context: ...], [UI Context: ...],
// [Session Bootstrap: ...] and [DB Change: ...] — instead of stripping them
// with a regex anchored on the first "]".
//
// That was the bug: a non-greedy `\[DB Change:[\s\S]*?\]` stops at whichever
// "]" comes first in the string, and a DB Change batch's own moment lines
// end in "[user]" — so with two or more moments the regex closes on the
// FIRST moment's "[user]", leaving everything after it (a second moment,
// then the real closing "]") behind as if it were something the user typed.
// This module instead counts bracket depth to find the prefix's own
// matching "]", so nested "[...]" inside it (like "[user]") can't confuse
// where the prefix ends.

export type TurnPrefixType =
  | 'temporal-context'
  | 'ui-context'
  | 'session-bootstrap'
  | 'db-change'
  | 'digest'
  | 'plain';

export interface ClassifiedTurn {
  type: TurnPrefixType;
  // Whatever followed the prefix — the real thing a person typed, if
  // anything. Empty when the turn is nothing but the prefix.
  rest: string;
  // Only set when type === 'db-change': the raw "a: b; c: d" body between
  // "[DB Change: " and the prefix's closing "]", ready for parseDbChangeItems.
  dbChangeBody?: string;
}

// Deliberately missing "Context" (the old `[Context: ...]` prefix) — nothing
// emits it any more, so it's not worth a case here. A turn stored by a build
// that predates this one can still carry it in chat_history (shared across
// builds, see docs/backlog.md), and will render raw if so; accepted rather
// than handled, since current history has already rotated past it.
const PREFIX_NAMES: Array<{ name: string; type: TurnPrefixType }> = [
  { name: 'Temporal Context', type: 'temporal-context' },
  { name: 'UI Context', type: 'ui-context' },
  { name: 'Session Bootstrap', type: 'session-bootstrap' },
  { name: 'DB Change', type: 'db-change' },
  // telegram-notify/index.ts's DIGEST_INSTRUCTION — the morning cron job's
  // ~40-line briefing instruction, persisted as a user-role turn in the
  // same shared chat_history the app reads. Before this was recognized
  // here, it fell through to `rest` whole and rendered as a raw user
  // bubble every morning around 08:00 (nothing else strips it; it isn't
  // stacked with any other prefix the way DB Change batches are).
  { name: 'Morning Digest', type: 'digest' },
];

// Given text starting at an opening "[", returns the index just past the
// matching closing "]" (tracking nested brackets), or null if the text
// never balances back to depth 0.
function findMatchingBracketEnd(
  text: string,
  openIndex: number
): number | null {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    if (text[i] === '[') depth++;
    else if (text[i] === ']') {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return null;
}

// A turn can stack more than one prefix (Temporal Context + UI Context, in
// that order — see useChatAgent.ts's sendMessage). Only the FIRST prefix
// found determines `type` (which is why the DB-change nudge puts its Temporal
// Context AFTER the [DB Change: ...] — see appendTemporalContext), but every
// leading prefix must be peeled off so `rest` is the real text, not the next
// prefix down the stack.
export function classifyTurnPrefix(text: string): ClassifiedTurn {
  let remaining = text;
  let firstType: TurnPrefixType | null = null;
  let dbChangeBody: string | undefined;

  for (;;) {
    const found = PREFIX_NAMES.find(({ name }) =>
      remaining.startsWith(`[${name}:`)
    );
    if (!found) break;
    const end = findMatchingBracketEnd(remaining, 0);
    if (end === null) break;
    if (firstType === null) {
      firstType = found.type;
      if (found.type === 'db-change') {
        dbChangeBody = remaining
          .slice(`[${found.name}:`.length, end - 1)
          .trim();
      }
    }
    remaining = remaining.slice(end).replace(/^\s+/, '');
  }

  if (firstType === null) return { type: 'plain', rest: text };
  return { type: firstType, rest: remaining, dbChangeBody };
}

// For the DB-change nudge (useChatAgent.ts): the model needs the current time
// to say what's overdue or due today, but the prefix has to stay first or the
// turn would classify as 'temporal-context' and lose its activity line.
export function appendTemporalContext(
  content: string,
  now: Date,
  timezone: string
): string {
  return `${content}\n[Temporal Context: current_time is ${now.toISOString()}, timezone is ${timezone}]`;
}

export interface DbChangeItem {
  entityType: string;
  entityId: string;
  // The entity's name at the time of the moment, carried in the prefix
  // itself (changeWatcher.ts's formatDbChangePrefix) — used by ActivityLine
  // (ChatPanel.tsx) when EntityChip can't resolve the entity from its
  // React Query caches. Those caches are filtered lists (done/cancelled
  // projects, deleted_at IS NULL tasks/sections) that exclude the entity
  // in exactly the cases that make a moment worth a nudge in the first
  // place (a 'status' moment landing on done/cancelled, or a 'deleted'
  // moment) — so without this, the activity line read "completed (project
  // unavailable)" for the one case it exists to describe.
  entityName: string | null;
  momentType: string;
  transition: string | null;
  authoredBy: string;
}

// Mirrors formatDbChangePrefix's line shape (changeWatcher.ts):
// "<entityType> <entityId> "<entityName>"?: <momentType>(<transition>)? [<authoredBy>]"
const ITEM_RE =
  /^(\w+) (\S+)(?: "([^"]*)")?: (\w+)(?: \(([^)]*)\))? \[(\w+)\]$/;

export function parseDbChangeItems(body: string): DbChangeItem[] {
  return body
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part): DbChangeItem | null => {
      const match = ITEM_RE.exec(part);
      if (!match) return null;
      const [
        ,
        entityType,
        entityId,
        entityName,
        momentType,
        transition,
        authoredBy,
      ] = match;
      return {
        entityType,
        entityId,
        entityName: entityName ?? null,
        momentType,
        transition: transition ?? null,
        authoredBy,
      };
    })
    .filter((item): item is DbChangeItem => item !== null);
}
