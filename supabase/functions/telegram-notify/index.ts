// Scheduled notifier for Khaos.
//
// Proactive counterpart to the telegram-bot webhook. Invoked by cron (pg_cron
// / Supabase Cron), not by Telegram, so it authenticates with its own shared
// secret (X-Khaos-Cron-Secret header) rather than the Telegram webhook secret.
//
// Two jobs, selected by the POST body { "job": "digest" | "reminders" }:
//
//   digest     Once each morning: hands the agent a briefing instruction and
//              sends Khaos's summary of overdue / due / scheduled work, plus
//              suggestions about elapsed targets and unscheduled tasks (it only
//              proposes — you confirm in a reply, which the webhook then acts
//              on). Threaded into the chat history so that follow-up works.
//
//   reminders  Every few minutes: finds scheduled tasks (events of type
//              'scheduled') whose window starts within the lead time and sends
//              a plain reminder. Deterministic — no model call.
//
// Idempotent via the telegram_notifications table, so overlapping or retried
// cron fires never double-send.
//
// verify_jwt is OFF (see supabase/config.toml). See ../telegram-bot/README.md
// for the cron setup.

import { sendMessage, ALLOWED_CHAT_IDS } from '../_shared/telegram.ts';
import { parseRangeLower } from '../_shared/range.ts';
import {
  db,
  runAgent,
  sendRenderedMessage,
  temporalContext,
  TIMEZONE,
} from '../_shared/khaos.ts';

const CRON_SECRET = Deno.env.get('KHAOS_CRON_SECRET') ?? '';
const REMINDER_LEAD_MINUTES = Number(
  Deno.env.get('REMINDER_LEAD_MINUTES') ?? '10'
);
const STALE_REVIEW_DAYS = Number(Deno.env.get('STALE_REVIEW_DAYS') ?? '3');

const CHAT_IDS: number[] = ALLOWED_CHAT_IDS.map((s) => Number(s)).filter((n) =>
  Number.isFinite(n)
);

const DIGEST_INSTRUCTION = `[Morning Digest: automated cron job, around 08:00 local time. Nobody typed this; produce a concise morning briefing to be read on Telegram.

Query the database for the current state and report only what matters. Every query of events or tasks in this briefing must filter deleted_at is null (query_rows does not do it on its own): a soft-deleted row is history, not agenda — never list it, not even as cancelled.

Cover, when present:
- overdue: tasks whose due date is in the past and whose status is not done or cancelled
- due today
- target today: tasks whose target window (tasks.target, a tstzrange) falls today, status not done or cancelled — same treatment as "due today", not an afterthought
- target starting soon: tasks whose target window starts within the next few days, status not done or cancelled — worth a heads-up before it's actually today
- today's scheduled tasks: events with event_type = 'scheduled' whose duration window falls today. Each such event links a task via task_id, and the event's duration (a tstzrange) IS the scheduled window — tasks themselves have no schedule column
- rotinas de hoje: events with event_type = 'routine' whose duration window falls today, in time order — plus events with event_type = 'fixed' AND routine_id not null (a routine occurrence the owner edited in Google Calendar is promoted to 'fixed' but keeps routine_id; it is still that routine's occurrence, so list it here too, not as a separate fixed commitment). These come from routine templates (table routines) materialized by a daily cron (or the materialize_routines tool) — a routine occurrence has NO status/done-ness of its own in the usual sense; it's just today's agenda item, not a task to chase. It DOES have a separate habit outcome, routine_status (done/partial/skipped, null until someone records it) — if a routine's most recent occurrences show a 'skipped' pattern, a brief, low-key mention is fine (never a scolding, never a suggested write), but do not propose marking status yourself; that's the kind of write this read-only briefing never makes
- scheduled windows that already ended (today or earlier) while the linked task is still not done
- tasks whose target window has already elapsed while the task is not done or cancelled
- important open tasks that have no scheduled event yet (unscheduled)
- stale in-review: tasks with status = 'in_review'. For each, find when it
  entered that status from the moments table (moment_type = 'status', value =
  'in_review', most recent such row per task — the row's created_at is the
  entry time). Any task that's been sitting in in_review for ${STALE_REVIEW_DAYS}+ days counts
  as stale. List stale ones FIRST, ahead of every other section above, most
  stale first — that's the point of this section, they've been left behind
  and need to surface before anything else.

For the elapsed targets and the unscheduled tasks: list them and OFFER to roll the target forward or to create a schedule, ending that offer with a [[confirm: ...]] token (see your main instructions) so it can be answered with a tap — but DO NOT modify anything in this turn. Make no write tool calls now; wait for my reply. If I later reply approving (by tapping a button or typing), act then.

Follow your OPENING TURN tone: brief, plain, no filler, no generic offers of help. If nothing meaningful stands out, say the shortest true thing. Plain Telegram text.]`;

// --- idempotency -----------------------------------------------------------

// Records that (chatId, kind, ref) was handled. Returns true if this is the
// first time (caller should send), false if it was already recorded. Marking
// happens before the send so overlapping cron fires can't double-notify; a
// send that then fails is logged and simply missed rather than duplicated.
async function claim(
  chatId: number,
  kind: string,
  ref: string
): Promise<boolean> {
  const { error } = await db
    .from('telegram_notifications')
    .insert({ chat_id: chatId, kind, ref });
  if (!error) return true;
  if (error.code === '23505') return false; // unique violation → already sent
  console.error('claim failed', kind, ref, error.message);
  return false;
}

// --- digest ----------------------------------------------------------------

function localDate(): string {
  // en-CA formats as YYYY-MM-DD, in the configured timezone.
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(
    new Date()
  );
}

async function runDigest(): Promise<void> {
  const ref = localDate();
  for (const chatId of CHAT_IDS) {
    if (!(await claim(chatId, 'digest', ref))) continue;
    try {
      const briefing = await runAgent(
        chatId,
        `${temporalContext()}${DIGEST_INSTRUCTION}`
      );
      if (briefing.trim()) await sendRenderedMessage(chatId, briefing);
    } catch (err) {
      console.error('digest failed for chat', chatId, err);
    }
  }
}

// --- reminders -------------------------------------------------------------

interface ScheduledEvent {
  id: string;
  name: string;
  duration: string; // tstzrange text, e.g. ["2026-07-20 11:00:00+00","..."]
}

function formatTime(d: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

async function runReminders(): Promise<void> {
  if (!CHAT_IDS.length) return;

  const now = new Date();
  const leadEnd = new Date(now.getTime() + REMINDER_LEAD_MINUTES * 60_000);
  const window = `[${now.toISOString()},${leadEnd.toISOString()})`;

  // Overlap catches events that start within the lead time as well as ones
  // already in progress; the lower-bound check below keeps only those about to
  // start, and claim() dedupes so an event is reminded once.
  const { data, error } = await db
    .from('events')
    .select('id,name,duration')
    .eq('event_type', 'scheduled')
    .is('deleted_at', null)
    .filter('duration', 'ov', window)
    .limit(50);

  if (error) {
    console.error('reminders query failed', error.message);
    return;
  }

  for (const ev of (data ?? []) as ScheduledEvent[]) {
    const start = parseRangeLower(ev.duration);
    if (!start) continue;
    // Only remind for windows that haven't started yet (starting within lead).
    if (start < now || start > leadEnd) continue;

    const mins = Math.max(
      0,
      Math.round((start.getTime() - now.getTime()) / 60_000)
    );
    const text = `Reminder: "${ev.name}" starts at ${formatTime(start)} (in ${mins} min).`;

    for (const chatId of CHAT_IDS) {
      if (await claim(chatId, 'reminder', ev.id)) {
        await sendMessage(chatId, text);
      }
    }
  }
}

// --- entry point -----------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }
  const presented = req.headers.get('x-khaos-cron-secret') ?? '';
  if (!CRON_SECRET || presented !== CRON_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  let body: { job?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  const job = (body.job ?? '').toLowerCase();

  const run =
    job === 'digest'
      ? runDigest()
      : job === 'reminders'
        ? runReminders()
        : null;

  if (!run) {
    return new Response('Unknown job', { status: 400 });
  }

  // Return 200 immediately; the work (agent calls / sends) finishes in the
  // background so the cron caller isn't held open.
  const work = run.catch((err) => console.error(`job ${job} error`, err));
  const runtime = (
    globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }
  ).EdgeRuntime;
  if (runtime?.waitUntil) {
    runtime.waitUntil(work);
  } else {
    await work;
  }

  return new Response('ok', { status: 200 });
});
