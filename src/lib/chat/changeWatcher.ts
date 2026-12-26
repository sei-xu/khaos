// Pure buffering/gating logic for the DB-change-detection watcher
// (useDbChangeFeed.ts wires this to a Realtime subscription + poll fallback).
// Kept free of Supabase/React/timers so it's unit-testable with injected
// clock values — the hook owns the actual setTimeout and "now".

export interface MomentRow {
  id: string;
  moment_type: string;
  value: string | null;
  previous_value: string | null;
  authored_by: string;
  created_at: string;
  task_id: string | null;
  section_id: string | null;
  project_id: string | null;
  routine_id: string | null;
  // Not a moments column — attached by useDbChangeFeed.ts (a follow-up
  // query against the entity's own table, unfiltered by status/deleted_at)
  // before formatDbChangePrefix runs, so the prefix — and ActivityLine's
  // fallback when EntityChip can't resolve the entity — can name the
  // entity even when it's a 'deleted' moment or a 'status' moment landing
  // on done/cancelled. Absent (undefined) until that attachment happens;
  // null means the lookup ran and found nothing.
  entity_name?: string | null;
}

// Deterministic gate, run before any model call: only these moment shapes
// are worth reacting to. 'status' is worthy only on the transitions a user
// would actually want followed up on (done/cancelled) — every other status
// move (todo <-> in_progress, etc.) stays silent. due/estimate/priority/
// renamed/moved/item/note and the rest are informative in the prefix but
// don't by themselves justify spending a model call.
const STATUS_VALUES_WORTH_A_NUDGE = new Set(['done', 'cancelled']);
// 'backlog_out' (see normalizeMomentType) is included deliberately, on the
// same footing as 'backlog': leaving the backlog is as much a user-visible
// move as entering it, worth the same nudge. This used to happen only by
// accident — isNudgeWorthy ran on the raw 'backlog' moment_type regardless
// of which edge it was — this makes it an explicit choice instead, now that
// formatDbChangePrefix and isNudgeWorthy share the same normalized type via
// normalizeMomentType below.
const MOMENT_TYPES_ALWAYS_WORTH_A_NUDGE = new Set([
  'created',
  'today',
  'backlog',
  'backlog_out',
  'deleted',
]);

// trg_moment_backlog (schema.sql) fires on either edge of the backlog rank
// crossing NULL — entering the backlog (value set) and leaving it (value
// null). Those are opposite events, so this gives the leaving case its own
// synthetic type instead of letting a caller guess from a null value:
// 'backlog' always means "added", 'backlog_out' always means "removed".
// Shared by formatDbChangePrefix and isNudgeWorthy so the two can't drift
// out of sync on which edge is which, or on whether 'backlog_out' is
// nudge-worthy.
export function normalizeMomentType(
  moment: Pick<MomentRow, 'moment_type' | 'value'>
): string {
  return moment.moment_type === 'backlog' && moment.value == null
    ? 'backlog_out'
    : moment.moment_type;
}

// Which entity a moment belongs to. chk_single_entity (schema.sql) makes the
// four FK columns mutually exclusive, but the order they're probed in — and
// the fact that a row with none of them set has no entity at all — was
// written out twice: here (for the prefix's "<type> <id>" pair) and in
// entityNameLookup.ts (for which table to read the name from). Drift between
// the two would name one entity in the activity line and look its name up in
// another's table, so both now go through this.
export type MomentEntityKind = 'task' | 'section' | 'project' | 'routine';

export function momentEntityRef(
  row: Pick<MomentRow, 'task_id' | 'section_id' | 'project_id' | 'routine_id'>
): { kind: MomentEntityKind; id: string } | null {
  if (row.task_id) return { kind: 'task', id: row.task_id };
  if (row.section_id) return { kind: 'section', id: row.section_id };
  if (row.project_id) return { kind: 'project', id: row.project_id };
  if (row.routine_id) return { kind: 'routine', id: row.routine_id };
  return null;
}

export function isNudgeWorthy(moment: MomentRow): boolean {
  if (moment.moment_type === 'status') {
    return STATUS_VALUES_WORTH_A_NUDGE.has(moment.value ?? '');
  }
  return MOMENT_TYPES_ALWAYS_WORTH_A_NUDGE.has(normalizeMomentType(moment));
}

// Accumulates moments between flushes. A "marked done" in the UI cascades
// into several moments (status, maybe item, maybe a sequence unlock later),
// so this waits for ~silenceMs of quiet before a batch is considered
// settled, rather than reacting to the first row.
export class ChangeBuffer {
  private pending: MomentRow[] = [];
  private lastPushAt: number | null = null;

  push(rows: MomentRow[], nowMs: number): void {
    const attributable = rows.filter((r) => r.authored_by !== 'assistant');
    if (!attributable.length) return;
    this.pending.push(...attributable);
    this.lastPushAt = nowMs;
  }

  isEmpty(): boolean {
    return this.pending.length === 0;
  }

  shouldFlush(nowMs: number, silenceMs: number): boolean {
    return (
      this.pending.length > 0 &&
      this.lastPushAt !== null &&
      nowMs - this.lastPushAt >= silenceMs
    );
  }

  // Drains the buffer unconditionally (so an all-noise batch doesn't keep
  // getting re-checked every tick) and returns the batch only if at least
  // one buffered row clears isNudgeWorthy — the returned rows include every
  // buffered row, not just the worthy ones, since the worthy row's context
  // (e.g. a 'due' change next to the 'status' done) is useful to the model.
  takeWorthyBatch(): { rows: MomentRow[]; lastMomentId: string } | null {
    const rows = this.pending;
    this.pending = [];
    this.lastPushAt = null;
    if (!rows.length || !rows.some(isNudgeWorthy)) return null;
    return { rows, lastMomentId: rows[rows.length - 1].id };
  }
}

// Session-level rate limiting: a cooldown between nudges, plus a hard cap
// on nudges per rolling hour (nudgeTimestampsMs is expected to already be
// pruned/accumulated by the caller — this just filters to the last hour so
// a caller that never prunes still gets a correct count).
export function canNudge(params: {
  lastNudgeAtMs: number | null;
  nudgeTimestampsMs: number[];
  nowMs: number;
  cooldownMs: number;
  maxPerHour: number;
}): boolean {
  const { lastNudgeAtMs, nudgeTimestampsMs, nowMs, cooldownMs, maxPerHour } =
    params;
  if (lastNudgeAtMs !== null && nowMs - lastNudgeAtMs < cooldownMs) {
    return false;
  }
  const hourAgo = nowMs - 60 * 60 * 1000;
  const recentCount = nudgeTimestampsMs.filter((t) => t > hourAgo).length;
  return recentCount < maxPerHour;
}

// formatDbChangePrefix interpolates free-form moment text (a task/section
// name, a note body, ...) into "(...)" segments and now also a quoted
// "<name>" segment, both of which turnPrefix.ts's ITEM_RE/
// findMatchingBracketEnd rely on being free of ';', '(', ')', '[', ']' and
// '"' — any of those breaks the parse (an unmatched line is dropped
// silently; an unmatched '[' or ']' can derail the whole prefix, see
// turnPrefix.test.ts). Stripping them here, at the source, is simpler than
// an escape/unescape round trip and loses nothing meaningful for a one-line
// activity summary; also cap length so one long rename can't blow up the
// prefix.
const MOMENT_TEXT_MAX_LENGTH = 40;

function sanitizeMomentText(text: string): string {
  const stripped = text.replace(/[;()[\]"]/g, '');
  return stripped.length > MOMENT_TEXT_MAX_LENGTH
    ? `${stripped.slice(0, MOMENT_TEXT_MAX_LENGTH)}…`
    : stripped;
}

// Renders the compact batch summary that becomes the [DB Change: ...]
// prefix on the hidden turn (see useChatAgent.ts / prompts.ts). One line per
// moment: entity type + id, optionally its name (see MomentRow.entity_name),
// moment type, previous->new (or just the value when there's no
// previous_value), and who authored it.
export function formatDbChangePrefix(rows: MomentRow[]): string {
  const lines = rows.map((r) => {
    const ref = momentEntityRef(r);
    const entityType = ref?.kind ?? 'unknown';
    const entityId = ref?.id ?? 'unknown';
    const name =
      r.entity_name != null ? sanitizeMomentText(r.entity_name) : null;
    const namePart = name ? ` "${name}"` : '';
    const value = r.value != null ? sanitizeMomentText(r.value) : null;
    const previousValue =
      r.previous_value != null ? sanitizeMomentText(r.previous_value) : null;
    const momentType = normalizeMomentType(r);
    // backlog_out's underlying row has value === null (that's what makes it
    // backlog_out, see normalizeMomentType) and previous_value === the rank
    // it's leaving — rendering that as "<rank>->null" would be redundant
    // with the moment type itself already saying "removed"; just the prior
    // rank is the useful half.
    const transition =
      momentType === 'backlog_out'
        ? (previousValue ?? '')
        : previousValue != null
          ? `${previousValue}->${value}`
          : (value ?? '');
    const suffix = transition ? ` (${transition})` : '';
    return `${entityType} ${entityId}${namePart}: ${momentType}${suffix} [${r.authored_by}]`;
  });
  return `[DB Change: ${lines.join('; ')}]`;
}

export const DEFAULT_SILENCE_MS = 8000;
export const DEFAULT_COOLDOWN_MINUTES = 10;
export const DEFAULT_MAX_PER_HOUR = 6;
