// Framework-agnostic core of the chat agent's database tools: tool schemas,
// argument coercion, and the executor. No runtime imports, no browser or Deno
// globals — the host injects a Supabase client and a schema-search function via
// ToolDeps. Shared by the in-app agent (src/lib/chat/tools.ts) and the Telegram
// bot Edge Function.
import type Anthropic from '@anthropic-ai/sdk';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  findDryWindows,
  clothingAdvice,
  isRainProbable,
  type DryWindow,
} from '../weather/advice.ts';
import {
  getDayForecast,
  getHoursForDate,
  type Forecast,
} from '../weather/forecast.ts';
import { wmoLabel } from '../weather/wmo.ts';
import type { WeatherLocation } from '../weather/location.ts';
import { localDateKey, localHourKey } from '../weather/localTime.ts';
import {
  defaultWindow,
  defaultWindowEnd,
  materializeRoutines,
} from '../routines/materialize.ts';
import {
  DEFAULT_ROUTINE_TIMEZONE,
  ROUTINE_STATUSES,
  localDayStart,
  localNoon,
} from '../routines/occurrences.ts';

// Everything the tool executor needs from its host, injected rather than
// imported: the browser app supplies its anon-key client (src/lib/chat/tools.ts)
// and the Telegram Edge Function supplies its service-role client. Keeping this
// module import-free at runtime is what lets Deno bundle it unchanged — the
// weather/* modules above are an exception by design: pure TS, zero browser/
// Deno globals, same "shared core" pattern as this file itself.
export interface ToolDeps {
  db: SupabaseClient;
  searchSchema: (query: string) => unknown;
  // Only get_weather_forecast needs these — both hosts resolve their own
  // location (stored row -> env vars -> geocode the timezone's city; see
  // src/lib/weather/location.ts) and know their own timezone.
  resolveWeatherLocation?: () => Promise<WeatherLocation | null>;
  fetchForecast?: (
    latitude: number,
    longitude: number,
    timezone: string
  ) => Promise<Forecast>;
  // Zone get_weather_forecast reports the forecast in — the user's actual
  // device/app zone, not the fixed routine-grid zone below. Falls back to
  // `timezone` (and then 'UTC') only on a host that doesn't supply one.
  weatherTimezone?: string;
  // IANA zone used by materialize_routines to resolve preferred_time into a
  // concrete instant (src/lib/routines/occurrences.ts). The Telegram/cron
  // side passes its own TIMEZONE constant; the browser binding
  // (src/lib/chat/tools.ts) deliberately does not pass the device's zone —
  // see DEFAULT_ROUTINE_TIMEZONE's comment. Defaults to
  // DEFAULT_ROUTINE_TIMEZONE when a host doesn't supply one.
  timezone?: string;
}

export const ALLOWED_TABLES = [
  'fields',
  'projects',
  'sections',
  'tasks',
  'task_items',
  'task_logs',
  'events',
  'routines',
  'moments',
  'moment_tags',
  'work_tags',
  'moment_tag_entities',
  'work_tag_entities',
  'sections_sequence',
  'tasks_sequence',
  'places',
  'travel_settings',
] as const;

export type AllowedTable = (typeof ALLOWED_TABLES)[number];

const VALID_OPERATORS = [
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'like',
  'ilike',
  'is',
  'in',
  'cs',
  'cd',
  'ov',
] as const;

type FilterOperator = (typeof VALID_OPERATORS)[number];

export interface RowFilter {
  column: string;
  operator: FilterOperator;
  value: unknown;
}

export interface SearchSchemaArgs {
  query: string;
}
export interface QueryRowsArgs {
  table: AllowedTable;
  select?: string;
  filters?: RowFilter[];
  orderBy?: string;
  ascending?: boolean;
  limit?: number;
}
export interface InsertRowArgs {
  table: AllowedTable;
  values: Record<string, unknown>;
}
export interface UpdateRowsArgs {
  table: AllowedTable;
  values: Record<string, unknown>;
  filters: RowFilter[];
}
export interface DeleteRowsArgs {
  table: AllowedTable;
  filters: RowFilter[];
}
export interface CallRpcArgs {
  name: string;
  args?: Record<string, unknown>;
}

function cleanPayload(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(cleanPayload);
  } else if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => [k, cleanPayload(v)])
    );
  }
  return value;
}

// Defensive typing: models occasionally emit `filters` as a JSON *string*
// instead of a real array (and `ascending`/`limit` as strings too). Accept
// both shapes here and coerce in executeTool() below, rather than rejecting
// an otherwise-fine tool call over a cosmetic type mismatch.
const looseFiltersSchema = {
  type: ['array', 'string'],
  description:
    'Row filters, combined with AND. Each entry MUST have all three keys column, operator and value — never a plain {column: value} map. ' +
    'Example: to filter event_type = scheduled, pass [{"column":"event_type","operator":"eq","value":"scheduled"}]. ' +
    'Range-typed columns (e.g. tstzrange columns like "duration" or "schedule") have no separate start/end column to filter — ' +
    'to test overlap with a window, use operator "ov" with a Postgres range literal value, ' +
    'e.g. [{"column":"duration","operator":"ov","value":"[2026-07-09 00:00:00,2026-07-10 00:00:00)"}] to find events on 2026-07-09. ' +
    'When filtering by a name or other free-text column on a value the person typed (not a value you already confirmed from a prior result), ' +
    'use operator "ilike" with %wildcards% instead of "eq" — stored values may differ in case, language, or phrasing from what was typed. ' +
    'Prefer a real array of these objects; a JSON-encoded string of the same shape is also accepted.',
  items: {
    type: 'object',
    properties: {
      column: { type: 'string' },
      operator: { type: 'string', enum: VALID_OPERATORS },
      value: {
        type: 'string',
        description: 'The literal value to compare against.',
      },
    },
    required: ['column', 'operator', 'value'],
    additionalProperties: false,
  },
};

// Backs the moment_note SYSTEM_INSTRUCTION already tells the model to fill
// in ("whenever you use a tool to modify an entity's status, priority, due
// date, or estimate, you must... provide it in the 'reason' parameter") —
// that instruction predates this property actually existing on the schema,
// so it was silently a no-op until now. See the stampAssistantMoments()
// executor below for how it reaches the resulting moment row.
const reasonSchema = {
  type: 'string',
  description:
    "Why this change is happening, in your own words — required whenever you're changing status, priority, due date, or estimate on tasks, sections, projects, or routines. Extract it from the conversation rather than inventing one. Attached to the moment this write logs, authored as 'assistant' rather than 'user' so it's clear the note is a stated reason, not a guess.",
};

// Grouped by category rather than one flat list — read/query and
// write/mutation today, joined by an oversight category from Phase 4 on.
// A flat list that made sense at six tools stops making sense at twenty.
//
// Anthropic's native tool shape: {name, description, input_schema}. Passed
// straight through as the `tools` param on client.messages.create — no
// wrapping needed the way OpenAI's {type:'function', function:{...}} did.
// Explicit `Anthropic.Tool[]` annotation matters here, not just style: without
// it TS widens each input_schema.type to `string`, which no longer satisfies
// Tool's `"object"` literal requirement.
export const READ_TOOL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: 'list_tasks_marked_for_day',
    description:
      'Lists tasks the user marked "for" a given day via the today/notToday moment toggle (the star button on a task) — i.e. what they want to work on that day, before any of it has been put on the calendar. ' +
      "A task's state for a day is derived, not a stored column: the most recent of its 'today'/'notToday' moments whose value equals that date decides whether it's currently marked. " +
      'This tool does that derivation for you — use it instead of querying the moments table directly for this purpose, since a plain filter on moments would show every toggle event, not just the current state. ' +
      'Excludes deleted and done/cancelled tasks. Returns full task rows (id, name, status, priority, due, estimate, section_id) so you can plan/schedule them — e.g. by creating "scheduled" events (insert_row on the events table, event_type "scheduled", linked via task_id) — without a second lookup.',
    input_schema: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description:
            "The day to check, as 'YYYY-MM-DD' in the user's own timezone — compute it from the Temporal Context prefix's current_time/timezone (for 'today') rather than guessing.",
        },
      },
      required: ['date'],
      additionalProperties: false,
    },
  },
  {
    name: 'suggest_task_placement',
    description:
      'Suggests where a new task should live in the field→project→section hierarchy, for when the user asks to create a task without naming a project or section. ' +
      'Returns every active (not deleted, not done/cancelled) project grouped by field, each with its active sections — open task count and last activity per section/project as tie-breakers. ' +
      'Does NOT rank or score candidates by name itself — match the task name against the returned names yourself (names mix Portuguese and English); use open_task_count and last_activity_at only to break ties between equally plausible sections. ' +
      'Call this before inserting an orphan task (one with no section_id) so you can propose a placement instead of silently leaving it unsectioned. ' +
      'The result may be truncated (see "truncated"/a section\'s "sections_truncated") when there are more active projects or sections than fit — if so, and nothing obviously fits, say that rather than guessing.',
    input_schema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description:
            "The new task's name, to match by hand against returned project/section names.",
        },
        limit: {
          type: ['integer', 'string'],
          description:
            'Max active projects to return. Default and cap 30. May be sent as a string.',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'suggest_task_estimate',
    description:
      'Suggests an estimate in minutes for a new task from historical actuals, for when the user asks to create a task without giving one. ' +
      'Tries, in order: tasks done in the same section, then the same project, then tasks sharing a work_tag with that section/project, then tasks whose name shares a word with the given name — stopping at the first level that has any match. ' +
      "Sums each matched task's closed task_logs into an actual-minutes figure, then returns the median and mean actual minutes across those tasks, plus the median of those tasks' own estimate column, up to 10 samples, and which basis was used. " +
      "Returns {basis: 'none', n: 0} when nothing comparable is found — state that plainly as a guess rather than inventing a number.",
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: "The new task's name." },
        section_id: {
          type: 'string',
          description:
            'Section the task would belong to, if known. Tried first.',
        },
        project_id: {
          type: 'string',
          description:
            'Project the task would belong to, if the section is not known but the project is.',
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
  {
    name: 'suggest_next_task',
    description:
      'Suggests what to work on next right after a task was just settled (e.g. marked done), for reacting to a [DB Change:] turn instead of just narrating the change back. ' +
      'Tries, in order, and stops at the first level with any match: (a) successors in tasks_sequence unlocked by this task (status moved to todo because every task_previous link is now resolved); ' +
      '(b) open sibling tasks in the same section; (c) open tasks sharing a work_tag with this task; (d) the head of the global backlog_rank queue. ' +
      "Returns {basis: 'none', n: 0} when nothing comparable is found — say that plainly rather than inventing a suggestion. " +
      'Excludes deleted and done/cancelled tasks throughout.',
    input_schema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'The task that was just settled (e.g. marked done).',
        },
        limit: {
          type: ['integer', 'string'],
          description: 'Max candidates to return. Default and cap 5.',
        },
      },
      required: ['task_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'search_schema',
    description:
      "Searches the database's schema (tables, columns, enum values, callable RPC functions) by keyword.",
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword to search for.' },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'query_rows',
    description: `Reads rows from a table (SELECT). Allowed tables: fields, projects, sections, tasks, task_items, task_logs, events, routines, moments, moment_tags, work_tags, moment_tag_entities, work_tag_entities, sections_sequence, tasks_sequence.`,
    input_schema: {
      type: 'object',
      properties: {
        table: { type: 'string', enum: ALLOWED_TABLES },
        select: {
          type: 'string',
          description: 'Comma-separated columns or "*"',
        },
        filters: looseFiltersSchema,
        orderBy: { type: 'string' },
        ascending: {
          type: ['boolean', 'string'],
          description: 'true/false. May be sent as a string.',
        },
        limit: {
          type: ['integer', 'string'],
          description: 'Max rows to return. May be sent as a string.',
        },
      },
      required: ['table'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_weather_forecast',
    description:
      'Gets the weather forecast for the configured location (see the weather location picker next to the timezone picker, or env fallback) — up to 7 days ahead, from today (no history), from Open-Meteo. ' +
      'Without "date", returns one summary row per day in the forecast horizon (min/max temperature, max rain probability, a short condition label). ' +
      'With "date", also returns that day\'s hourly series and its dry windows (contiguous hours with low rain probability/amount) — use this to answer things like "vai chover na hora do evento X?" or to suggest a dry time to leave/return. ' +
      'A date outside the horizon (past, or more than ~7 days ahead) returns null for that day rather than invented data — say so plainly instead of guessing.',
    input_schema: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description:
            "A specific day as 'YYYY-MM-DD', in the user's own timezone — compute it from the Temporal Context prefix rather than guessing. Omit to get the whole available horizon as daily summaries only.",
        },
      },
      required: [],
      additionalProperties: false,
    },
  },
];

// New tools default here: require an explicit, reviewed decision to mark a
// tool as auto-executing instead. As agent autonomy grows, the cost of a
// wrong default goes up — keep the safe path the path of least resistance.
export const WRITE_TOOL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: 'insert_row',
    description: `Inserts a single new row into a table. Allowed tables: ${ALLOWED_TABLES.join(', ')}.`,
    input_schema: {
      type: 'object',
      properties: {
        table: { type: 'string', enum: ALLOWED_TABLES },
        values: {
          type: 'object',
          description: 'Column/value pairs to insert.',
          additionalProperties: true,
        },
        reason: reasonSchema,
      },
      required: ['table', 'values'],
      additionalProperties: false,
    },
  },
  {
    name: 'update_rows',
    description: `Updates rows matching given filters. Allowed tables: ${ALLOWED_TABLES.join(', ')}.`,
    input_schema: {
      type: 'object',
      properties: {
        table: { type: 'string', enum: ALLOWED_TABLES },
        values: {
          type: 'object',
          description: 'Column/value pairs to set.',
          additionalProperties: true,
        },
        filters: looseFiltersSchema,
        reason: reasonSchema,
      },
      required: ['table', 'values', 'filters'],
      additionalProperties: false,
    },
  },
  {
    name: 'delete_rows',
    description: `Deletes rows matching given filters. Allowed tables: ${ALLOWED_TABLES.join(', ')}.`,
    input_schema: {
      type: 'object',
      properties: {
        table: { type: 'string', enum: ALLOWED_TABLES },
        filters: looseFiltersSchema,
      },
      required: ['table', 'filters'],
      additionalProperties: false,
    },
  },
  {
    name: 'call_rpc',
    description: 'Calls a Postgres RPC function exposed by Supabase.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Name of the RPC function.' },
        args: {
          type: 'object',
          description: 'Named arguments for the RPC function.',
          additionalProperties: true,
        },
      },
      required: ['name'],
      additionalProperties: false,
    },
  },
];

// Phase 4's oversight category: read-only, like READ_TOOL_DEFINITIONS, but
// kept separate because it reads from oversight_notes specifically rather
// than any of ALLOWED_TABLES — a dedicated tool instead of routing it through
// query_rows, since the model shouldn't need to know that table exists to use
// the generic CRUD tools.
export const OVERSIGHT_TOOL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: 'recall_oversight_notes',
    description:
      'Reads recent notes from the background oversight agent — patterns or notable batches of database changes it noticed across the whole app, not just what happened in this conversation. Use this to inform a proactive check-in (e.g. the session opener) or when the user asks something these notes might address. An empty result is normal, not an error — most of the time there is nothing to report.',
    input_schema: {
      type: 'object',
      properties: {
        since: {
          type: 'string',
          description:
            'ISO 8601 timestamp; only notes created after this. Defaults to roughly the last 48 hours.',
        },
        limit: {
          type: ['integer', 'string'],
          description:
            'Max notes to return, default 10, capped at 25. May be sent as a string.',
        },
      },
      required: [],
      additionalProperties: false,
    },
  },
];

// Routines (public.routines) had full CRUD via the generic tables above
// long before anything generated the events they describe. These two tools
// are the "via" the model should use instead of hand-building a routine
// event: materialize_routines shares the exact scheduling logic
// (src/lib/routines/occurrences.ts) that the daily cron
// (supabase/functions/routine-events) runs, so the two can't drift on what
// "3x_week" or "preferred_time: evening" means; set_routine_status is the
// only way a routine occurrence's habit outcome (done/partial/skipped) gets
// recorded, since the DB never infers it on its own.
export const ROUTINE_TOOL_DEFINITIONS: Anthropic.Tool[] = [
  {
    name: 'materialize_routines',
    description:
      "Generates routine occurrences (events with event_type='routine') for every active routine across a date window, using the same scheduling rules as the daily cron: frequency distribution (including spreading Nx_week/monthly routines across different days so they don't pile onto the same slot), preferred_time windows, estimate-based duration, and reschedule-on-skip makeups (only for Nx_week routines — see set_routine_status). Safe to call even if the window overlaps what the cron already generated — it never creates a duplicate occurrence. The window (to - from) cannot exceed 90 days. Use this instead of inserting routine events by hand.",
    input_schema: {
      type: 'object',
      properties: {
        from: {
          type: 'string',
          description:
            'ISO 8601 start of the window (inclusive). Defaults to the start of the current local day. The window is always snapped to local-day boundaries, so a value with a time component is rounded down to the start of that local day.',
        },
        to: {
          type: 'string',
          description:
            'ISO 8601 end of the window (exclusive). Defaults to the start of the local day 7 days after from. The window is always snapped to local-day boundaries, so a value with a time component is rounded down to the start of that local day.',
        },
      },
      required: [],
      additionalProperties: false,
    },
  },
  {
    name: 'set_routine_status',
    description:
      "Marks a generated routine occurrence's habit outcome for that day: 'done', 'partial', or 'skipped'. Only valid on an events row with event_type='routine' — scheduled/fixed events have no such concept and this will fail on them. A 'skipped' occurrence earns exactly one makeup the next time materialize_routines (or the cron) runs, placed on a later, otherwise-free day the same week — but only for Nx_week routines (1x_week..5x_week); daily, every_2_days, weekday, weekend, 1x_month and 2x_month never get a makeup. This does not reschedule anything itself, it only records the outcome.",
    input_schema: {
      type: 'object',
      properties: {
        event_id: {
          type: 'string',
          description: 'id of the events row (the routine occurrence) to mark.',
        },
        status: { type: 'string', enum: ROUTINE_STATUSES },
      },
      required: ['event_id', 'status'],
      additionalProperties: false,
    },
  },
];

// Static across calls, same as SYSTEM_BLOCKS — the cache_control on the last
// entry covers the whole array (caching is cumulative up to the breakpoint),
// so the tool schemas are read from cache instead of recounted every turn.
export const TOOL_DEFINITIONS: Anthropic.Tool[] = [
  ...READ_TOOL_DEFINITIONS,
  ...WRITE_TOOL_DEFINITIONS,
  ...OVERSIGHT_TOOL_DEFINITIONS,
  ...ROUTINE_TOOL_DEFINITIONS,
];
TOOL_DEFINITIONS[TOOL_DEFINITIONS.length - 1] = {
  ...TOOL_DEFINITIONS[TOOL_DEFINITIONS.length - 1],
  cache_control: { type: 'ephemeral' },
};

// Derived from the grouped arrays above rather than listed separately, so
// the two can't drift out of sync as tools are added.
export const READ_TOOLS = new Set(READ_TOOL_DEFINITIONS.map((t) => t.name));
export const WRITE_TOOLS = new Set(WRITE_TOOL_DEFINITIONS.map((t) => t.name));
export const OVERSIGHT_TOOLS = new Set(
  OVERSIGHT_TOOL_DEFINITIONS.map((t) => t.name)
);
export const ROUTINE_TOOLS = new Set(
  ROUTINE_TOOL_DEFINITIONS.map((t) => t.name)
);

// Recebe `unknown` em vez de `string` de propósito: o que chega aqui vem dos
// argumentos que o modelo emitiu, e esta é justamente a checagem de runtime que
// os promove a AllowedTable. Exigir `string` na entrada só empurraria um cast
// para cada chamador.
function assertAllowedTable(table: unknown): asserts table is AllowedTable {
  if (
    typeof table !== 'string' ||
    !(ALLOWED_TABLES as readonly string[]).includes(table)
  ) {
    throw new Error(`"${String(table)}" is not a recognized table.`);
  }
}

function applyFilters<
  T extends { filter: (column: string, operator: string, value: unknown) => T },
>(query: T, filters?: RowFilter[]): T {
  let q = query;
  for (const f of filters || []) {
    q = q.filter(f.column, f.operator, f.value);
  }
  return q;
}

// The model occasionally collapses filters into a plain {column: value} map
// (e.g. {"id": "Chicago"}) instead of the documented array-of-objects shape.
// Treat every entry as an equality filter rather than dropping it — silently
// coercing an unrecognized shape to [] here would strip the WHERE clause
// entirely, turning an update/delete meant for one row into one that hits
// every row in the table.
function objectToFilters(obj: Record<string, unknown>): RowFilter[] {
  return Object.entries(obj).map(([column, value]) => ({
    column,
    operator: 'eq' as const,
    value,
  }));
}

// Filters may legitimately arrive as a real array, or (because the model
// sometimes emits them that way, and Groq's schema now permits it) as a
// JSON-encoded string, or as a plain object map. Normalize to an array here,
// once, for every tool.
export function coerceFilters(raw: unknown): RowFilter[] {
  if (Array.isArray(raw)) return raw as RowFilter[];
  if (raw !== null && typeof raw === 'object') {
    return objectToFilters(raw as Record<string, unknown>);
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (parsed !== null && typeof parsed === 'object') {
        return objectToFilters(parsed);
      }
      return [];
    } catch {
      return [];
    }
  }
  return [];
}

// The model sometimes calls the singular/plural variant of a tool name, or
// uses "set" instead of the documented "values" key for insert_row/
// update_rows. Normalize both before dispatch so a cosmetic mismatch doesn't
// surface as "Unknown tool" or silently drop the payload.
const TOOL_NAME_ALIASES: Record<string, string> = {
  update_row: 'update_rows',
  insert_rows: 'insert_row',
  delete_row: 'delete_rows',
  query_row: 'query_rows',
};

export function normalizeToolName(name: string): string {
  return TOOL_NAME_ALIASES[name] ?? name;
}

// Like filters, "values" (or the "set" alias) may arrive as a real object or
// as a JSON-encoded string.
export function coerceValues(
  raw: Record<string, unknown>
): Record<string, unknown> {
  const candidate = raw.values ?? raw.set ?? {};
  if (typeof candidate === 'string') {
    try {
      const parsed = JSON.parse(candidate);
      return parsed !== null && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  return candidate as Record<string, unknown>;
}

function coerceBoolean(raw: unknown, fallback: boolean): boolean {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw.toLowerCase() !== 'false';
  return fallback;
}

function coerceInt(raw: unknown, fallback: number): number {
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') {
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? fallback : n;
  }
  return fallback;
}

// Mirrors moment_entity_column() in schema.sql plus the task_items special
// case (its moments are logged against the *parent* task_id, not its own
// id — see trg_moment_item() in 20261024010000_moments_full_coverage.sql).
// Tables without an entry here (fields, events, task_logs, moments itself,
// the tag/sequence tables) either don't get moments at all or aren't
// reachable through this generic path.
const MOMENT_ENTITY_COLUMN: Partial<Record<AllowedTable, string>> = {
  tasks: 'task_id',
  sections: 'section_id',
  projects: 'project_id',
  routines: 'routine_id',
  task_items: 'task_id',
};

// Which field on an affected row to read as the entity id used to scope the
// moments update — 'id' for every table except task_items, whose own id
// isn't the moments entity key.
const MOMENT_ENTITY_ID_FIELD: Partial<Record<AllowedTable, string>> = {
  task_items: 'task_id',
};

// The insert/update trigger already logged a moment with moment_note null
// and authored_by='user' by the time this runs (Postgres AFTER triggers fire
// synchronously, before the client sees the response). This stamps
// authored_by='assistant' on whichever of those moments resulted from *this*
// call — unconditionally, so the DB-change watcher (changeWatcher.ts) can
// tell the assistant's own writes apart from the user's and not loop back on
// itself — and additionally attaches the model's reason as moment_note when
// one was given. Scoped by affected row id, a `since` timestamp captured
// just before the write, and moment_note still being null, so it can't reach
// a moment from an unrelated request or overwrite a note someone already
// gave. Best-effort: a failed stamp shouldn't undo a write that already
// succeeded, so errors are swallowed here rather than thrown.
async function stampAssistantMoments(
  db: SupabaseClient,
  table: AllowedTable,
  rows: unknown,
  reason: unknown,
  since: string
): Promise<void> {
  const entityColumn = MOMENT_ENTITY_COLUMN[table];
  if (!entityColumn) return;
  const idField = MOMENT_ENTITY_ID_FIELD[table] ?? 'id';

  const ids = Array.from(
    new Set(
      (Array.isArray(rows) ? rows : [])
        .map((r) => (r as Record<string, unknown>)[idField])
        .filter((id): id is string => typeof id === 'string')
    )
  );
  if (!ids.length) return;

  const patch: Record<string, unknown> = { authored_by: 'assistant' };
  if (typeof reason === 'string' && reason.trim()) patch.moment_note = reason;

  const { error } = await db
    .from('moments')
    .update(patch)
    .in(entityColumn, ids)
    .gte('created_at', since)
    .is('moment_note', null);
  if (error) console.error('stampAssistantMoments failed', error.message);
}

// Mirrors rangeDurationMinutes() in src/lib/range.ts, duplicated rather than
// imported: a relative import here would need an explicit .ts extension to
// resolve under Deno (supabase/functions/_shared/khaos.ts imports this file
// by path), so toolsCore.ts stays import-free by convention. Returns null
// for a still-open log (no upper bound) instead of 0, so callers can tell
// "running" apart from "took no time".
function closedRangeMinutes(rangeStr: unknown): number | null {
  if (typeof rangeStr !== 'string') return null;
  const inner = rangeStr.slice(1, -1);
  const commaIdx = inner.indexOf(',');
  if (commaIdx === -1) return null;
  const startRaw = inner.slice(0, commaIdx).replace(/^"|"$/g, '').trim();
  const endRaw = inner
    .slice(commaIdx + 1)
    .replace(/^"|"$/g, '')
    .trim();
  if (!startRaw || !endRaw) return null;
  const start = new Date(startRaw);
  const end = new Date(endRaw);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
}

function median(nums: number[]): number | null {
  if (!nums.length) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mean(nums: number[]): number | null {
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

// insert_row/update_rows go through the generic CRUD path for 'routines'
// (full CRUD predates materialize_routines/set_routine_status — see
// ROUTINE_TOOL_DEFINITIONS' comment), so creating or editing a routine's
// definition this way hits the exact same triggers the browser's
// routinesApi does (trg_routine_deactivated, trg_routine_name_propagated):
// an edit to frequency/preferred_time/estimate/active or a brand-new
// routine leaves nothing on the calendar until the next materialization.
// It never throws: by the time it runs the routine write has committed, and
// reporting the call as failed would make the model repeat it — a repeated
// insert_row creates a second routine. The failure is returned instead, for
// the caller to attach to the write's own result. Same default window as the
// materialize_routines tool case below (now..+7d, local-day snapped).
async function rematerializeRoutinesWindow(
  db: SupabaseClient,
  timezone: string | undefined
): Promise<{ rematerialize_error?: string }> {
  const timeZone = timezone || DEFAULT_ROUTINE_TIMEZONE;
  try {
    await materializeRoutines(db, { ...defaultWindow(timeZone), timeZone });
    return {};
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('rematerialize after routine write failed', message);
    return {
      rematerialize_error: `The routine write WAS saved — do not repeat it. Only regenerating its occurrences failed: ${message}. Call materialize_routines to retry that step.`,
    };
  }
}

// A materialize_routines bound. A value with no UTC offset ('2026-11-10', or
// with a time but no 'Z'/offset) names a local day: `new Date` would read the
// bare date as UTC midnight, which is the previous day in America/Sao_Paulo.
function parseWindowBound(value: string, timeZone: string): Date {
  const local = value.match(
    /^(\d{4}-\d{2}-\d{2})([T ]\d{2}(:\d{2}(:\d{2}(\.\d+)?)?)?)?$/
  );
  if (local && !Number.isNaN(new Date(local[1]).getTime())) {
    return localNoon(local[1], timeZone)!;
  }
  return new Date(value);
}

export async function executeTool(
  deps: ToolDeps,
  rawName: string,
  args: Record<string, unknown>
): Promise<unknown> {
  const { db, searchSchema } = deps;
  const name = normalizeToolName(rawName);
  switch (name) {
    case 'list_tasks_marked_for_day': {
      const a = args as { date?: unknown };
      const date = typeof a.date === 'string' ? a.date : undefined;
      if (!date) throw new Error('list_tasks_marked_for_day requires a date');

      const { data: momentRows, error: momentsError } = await db
        .from('moments')
        .select('task_id, moment_type, created_at')
        .in('moment_type', ['today', 'notToday'])
        .eq('value', date)
        .not('task_id', 'is', null)
        .order('created_at', { ascending: false });
      if (momentsError) throw new Error(momentsError.message);

      const seen = new Set<string>();
      const markedTaskIds: string[] = [];
      for (const row of (momentRows ?? []) as {
        task_id: string;
        moment_type: 'today' | 'notToday';
      }[]) {
        if (seen.has(row.task_id)) continue;
        seen.add(row.task_id);
        if (row.moment_type === 'today') markedTaskIds.push(row.task_id);
      }
      if (!markedTaskIds.length) return { date, tasks: [] };

      const { data: tasks, error: tasksError } = await db
        .from('tasks')
        .select('id, name, status, priority, due, estimate, section_id')
        .in('id', markedTaskIds)
        .is('deleted_at', null)
        .not('status', 'in', '(done,cancelled)');
      if (tasksError) throw new Error(tasksError.message);
      return { date, tasks: cleanPayload(tasks ?? []) };
    }
    case 'suggest_task_placement': {
      const a = args as { name?: unknown; limit?: unknown };
      const taskName = typeof a.name === 'string' ? a.name : '';
      const PROJECT_LIMIT = Math.min(coerceInt(a.limit, 30), 30);
      const SECTIONS_PER_PROJECT = 12;

      const {
        data: projectRows,
        error: pErr,
        count: projectCount,
      } = await db
        .from('projects')
        .select('id, name, status, field_id', { count: 'exact' })
        .is('deleted_at', null)
        .not('status', 'in', '(done,cancelled)')
        .order('name', { ascending: true })
        .limit(PROJECT_LIMIT);
      if (pErr) throw new Error(pErr.message);

      const projects = (projectRows ?? []) as {
        id: string;
        name: string;
        status: string;
        field_id: string | null;
      }[];
      const projectIds = projects.map((p) => p.id);

      const { data: sectionRows, error: secErr } = projectIds.length
        ? await db
            .from('sections')
            .select('id, name, status, is_infinite, project_id')
            .in('project_id', projectIds)
            .is('deleted_at', null)
            .not('status', 'in', '(done,cancelled)')
        : { data: [], error: null };
      if (secErr) throw new Error(secErr.message);
      const sections = (sectionRows ?? []) as {
        id: string;
        name: string;
        status: string;
        is_infinite: boolean;
        project_id: string;
      }[];
      const sectionIds = sections.map((s) => s.id);

      const { data: taskRows, error: tErr } = sectionIds.length
        ? await db
            .from('tasks')
            .select('section_id')
            .in('section_id', sectionIds)
            .is('deleted_at', null)
            .not('status', 'in', '(done,cancelled)')
        : { data: [], error: null };
      if (tErr) throw new Error(tErr.message);
      const openTaskCountBySection = new Map<string, number>();
      for (const row of (taskRows ?? []) as { section_id: string | null }[]) {
        if (!row.section_id) continue;
        openTaskCountBySection.set(
          row.section_id,
          (openTaskCountBySection.get(row.section_id) ?? 0) + 1
        );
      }

      const { data: momentRows, error: mErr } = await db
        .from('moments')
        .select('project_id, section_id, created_at')
        .order('created_at', { ascending: false })
        .limit(200);
      if (mErr) throw new Error(mErr.message);
      const lastActivityByProject = new Map<string, string>();
      const lastActivityBySection = new Map<string, string>();
      for (const row of (momentRows ?? []) as {
        project_id: string | null;
        section_id: string | null;
        created_at: string;
      }[]) {
        if (row.project_id && !lastActivityByProject.has(row.project_id)) {
          lastActivityByProject.set(row.project_id, row.created_at);
        }
        if (row.section_id && !lastActivityBySection.has(row.section_id)) {
          lastActivityBySection.set(row.section_id, row.created_at);
        }
      }

      const fieldIds = Array.from(
        new Set(
          projects
            .map((p) => p.field_id)
            .filter((id): id is string => Boolean(id))
        )
      );
      const { data: fieldRows, error: fErr } = fieldIds.length
        ? await db.from('fields').select('id, name').in('id', fieldIds)
        : { data: [], error: null };
      if (fErr) throw new Error(fErr.message);
      const fieldNameById = new Map(
        ((fieldRows ?? []) as { id: string; name: string }[]).map((f) => [
          f.id,
          f.name,
        ])
      );

      const sectionsByProject = new Map<string, typeof sections>();
      for (const s of sections) {
        const list = sectionsByProject.get(s.project_id) ?? [];
        list.push(s);
        sectionsByProject.set(s.project_id, list);
      }

      const projectSummaries = projects.map((p) => {
        const projectSections = (sectionsByProject.get(p.id) ?? [])
          .slice()
          .sort((x, y) =>
            (lastActivityBySection.get(y.id) ?? '').localeCompare(
              lastActivityBySection.get(x.id) ?? ''
            )
          );
        return {
          id: p.id,
          name: p.name,
          status: p.status,
          field_id: p.field_id,
          field_name: p.field_id
            ? (fieldNameById.get(p.field_id) ?? null)
            : null,
          last_activity_at: lastActivityByProject.get(p.id) ?? null,
          sections: projectSections.slice(0, SECTIONS_PER_PROJECT).map((s) => ({
            id: s.id,
            name: s.name,
            status: s.status,
            is_infinite: s.is_infinite,
            open_task_count: openTaskCountBySection.get(s.id) ?? 0,
            last_activity_at: lastActivityBySection.get(s.id) ?? null,
          })),
          sections_truncated: projectSections.length > SECTIONS_PER_PROJECT,
        };
      });

      return cleanPayload({
        task_name: taskName,
        projects: projectSummaries,
        truncated: (projectCount ?? projects.length) > projects.length,
      });
    }
    case 'suggest_task_estimate': {
      const a = args as {
        name?: unknown;
        section_id?: unknown;
        project_id?: unknown;
      };
      const taskName = typeof a.name === 'string' ? a.name : '';
      const sectionId =
        typeof a.section_id === 'string' ? a.section_id : undefined;
      const projectId =
        typeof a.project_id === 'string' ? a.project_id : undefined;

      const CANDIDATE_LIMIT = 40;
      let basis: 'section' | 'project' | 'work_tag' | 'name_tokens' | 'none' =
        'none';
      let taskIds: string[] = [];

      if (sectionId) {
        const { data, error } = await db
          .from('tasks')
          .select('id')
          .eq('section_id', sectionId)
          .eq('status', 'done')
          .is('deleted_at', null)
          .limit(CANDIDATE_LIMIT);
        if (error) throw new Error(error.message);
        taskIds = (data ?? []).map((r: { id: string }) => r.id);
        if (taskIds.length) basis = 'section';
      }

      if (!taskIds.length && projectId) {
        const { data: sectionRows, error: sErr } = await db
          .from('sections')
          .select('id')
          .eq('project_id', projectId)
          .is('deleted_at', null);
        if (sErr) throw new Error(sErr.message);
        const sectionIds = (sectionRows ?? []).map((r: { id: string }) => r.id);
        if (sectionIds.length) {
          const { data, error } = await db
            .from('tasks')
            .select('id')
            .in('section_id', sectionIds)
            .eq('status', 'done')
            .is('deleted_at', null)
            .limit(CANDIDATE_LIMIT);
          if (error) throw new Error(error.message);
          taskIds = (data ?? []).map((r: { id: string }) => r.id);
          if (taskIds.length) basis = 'project';
        }
      }

      if (!taskIds.length && (sectionId || projectId)) {
        const tagIdSet = new Set<string>();
        for (const [column, value] of [
          ['section_id', sectionId],
          ['project_id', projectId],
        ] as const) {
          if (!value) continue;
          const { data, error } = await db
            .from('work_tag_entities')
            .select('work_tag_id')
            .eq(column, value);
          if (error) throw new Error(error.message);
          for (const row of (data ?? []) as {
            work_tag_id: string | null;
          }[]) {
            if (row.work_tag_id) tagIdSet.add(row.work_tag_id);
          }
        }
        if (tagIdSet.size) {
          const { data: taggedEntities, error } = await db
            .from('work_tag_entities')
            .select('task_id')
            .in('work_tag_id', Array.from(tagIdSet))
            .not('task_id', 'is', null);
          if (error) throw new Error(error.message);
          const candidateIds = Array.from(
            new Set(
              (taggedEntities ?? [])
                .map((r: { task_id: string | null }) => r.task_id)
                .filter((id): id is string => Boolean(id))
            )
          );
          if (candidateIds.length) {
            const { data, error: tErr } = await db
              .from('tasks')
              .select('id')
              .in('id', candidateIds)
              .eq('status', 'done')
              .is('deleted_at', null)
              .limit(CANDIDATE_LIMIT);
            if (tErr) throw new Error(tErr.message);
            taskIds = (data ?? []).map((r: { id: string }) => r.id);
            if (taskIds.length) basis = 'work_tag';
          }
        }
      }

      if (!taskIds.length && taskName.trim()) {
        const tokens = taskName
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 4)
          .slice(0, 5);
        if (tokens.length) {
          const orExpr = tokens.map((t) => `name.ilike.%${t}%`).join(',');
          const { data, error } = await db
            .from('tasks')
            .select('id')
            .or(orExpr)
            .eq('status', 'done')
            .is('deleted_at', null)
            .limit(CANDIDATE_LIMIT);
          if (error) throw new Error(error.message);
          taskIds = (data ?? []).map((r: { id: string }) => r.id);
          if (taskIds.length) basis = 'name_tokens';
        }
      }

      if (!taskIds.length) {
        return { basis: 'none', n: 0 };
      }

      const { data: logRows, error: logErr } = await db
        .from('task_logs')
        .select('task_id, duration')
        .in('task_id', taskIds);
      if (logErr) throw new Error(logErr.message);

      const minutesByTask = new Map<string, number>();
      for (const row of (logRows ?? []) as {
        task_id: string | null;
        duration: unknown;
      }[]) {
        if (!row.task_id) continue;
        const minutes = closedRangeMinutes(row.duration);
        if (minutes === null) continue;
        minutesByTask.set(
          row.task_id,
          (minutesByTask.get(row.task_id) ?? 0) + minutes
        );
      }

      const actualMinutes = Array.from(minutesByTask.values());
      if (!actualMinutes.length) {
        return { basis: 'none', n: 0 };
      }

      const { data: taskRows, error: taskErr } = await db
        .from('tasks')
        .select('id, name, estimate')
        .in('id', Array.from(minutesByTask.keys()));
      if (taskErr) throw new Error(taskErr.message);

      const estimateMinutes = (
        (taskRows ?? []) as {
          id: string;
          name: string;
          estimate: number | null;
        }[]
      )
        .map((t) => t.estimate)
        .filter((e): e is number => typeof e === 'number');

      const samples = (
        (taskRows ?? []) as {
          id: string;
          name: string;
          estimate: number | null;
        }[]
      )
        .map((t) => ({
          id: t.id,
          name: t.name,
          estimate: t.estimate ?? null,
          actual_minutes: minutesByTask.get(t.id) ?? null,
        }))
        .slice(0, 10);

      return cleanPayload({
        basis,
        n: actualMinutes.length,
        median_actual_minutes: median(actualMinutes),
        mean_actual_minutes: mean(actualMinutes),
        median_estimate_minutes: median(estimateMinutes),
        samples,
      });
    }
    case 'suggest_next_task': {
      const a = args as { task_id?: unknown; limit?: unknown };
      const taskId = typeof a.task_id === 'string' ? a.task_id : '';
      if (!taskId) throw new Error('suggest_next_task requires a task_id');
      const limit = Math.min(coerceInt(a.limit, 5), 5);

      const { data: taskRows, error: taskErr } = await db
        .from('tasks')
        .select('id, section_id')
        .eq('id', taskId)
        .limit(1);
      if (taskErr) throw new Error(taskErr.message);
      const task = (taskRows ?? [])[0] as
        { id: string; section_id: string | null } | undefined;
      if (!task) throw new Error(`suggest_next_task: task ${taskId} not found`);

      const TASK_COLUMNS =
        'id, name, status, priority, due, estimate, section_id';
      let basis: 'sequence' | 'section' | 'work_tag' | 'backlog' | 'none' =
        'none';
      let candidates: unknown[] = [];

      const { data: seqRows, error: seqErr } = await db
        .from('tasks_sequence')
        .select('task_next')
        .eq('task_previous', taskId);
      if (seqErr) throw new Error(seqErr.message);
      const successorIds = (seqRows ?? [])
        .map((r: { task_next: string }) => r.task_next)
        .filter(Boolean);
      if (successorIds.length) {
        const { data, error } = await db
          .from('tasks')
          .select(TASK_COLUMNS)
          .in('id', successorIds)
          .eq('status', 'todo')
          .is('deleted_at', null)
          .limit(limit);
        if (error) throw new Error(error.message);
        candidates = data ?? [];
        if (candidates.length) basis = 'sequence';
      }

      if (!candidates.length && task.section_id) {
        const { data, error } = await db
          .from('tasks')
          .select(TASK_COLUMNS)
          .eq('section_id', task.section_id)
          .neq('id', taskId)
          .not('status', 'in', '(done,cancelled)')
          .is('deleted_at', null)
          .order('priority', { ascending: true })
          .order('due', { ascending: true })
          .limit(limit);
        if (error) throw new Error(error.message);
        candidates = data ?? [];
        if (candidates.length) basis = 'section';
      }

      if (!candidates.length) {
        const { data: tagRows, error: tagErr } = await db
          .from('work_tag_entities')
          .select('work_tag_id')
          .eq('task_id', taskId);
        if (tagErr) throw new Error(tagErr.message);
        const tagIds = Array.from(
          new Set(
            (tagRows ?? [])
              .map((r: { work_tag_id: string | null }) => r.work_tag_id)
              .filter((id): id is string => Boolean(id))
          )
        );
        if (tagIds.length) {
          const { data: taggedEntities, error: teErr } = await db
            .from('work_tag_entities')
            .select('task_id')
            .in('work_tag_id', tagIds)
            .not('task_id', 'is', null)
            .neq('task_id', taskId);
          if (teErr) throw new Error(teErr.message);
          const candidateIds = Array.from(
            new Set(
              (taggedEntities ?? [])
                .map((r: { task_id: string | null }) => r.task_id)
                .filter((id): id is string => Boolean(id))
            )
          );
          if (candidateIds.length) {
            const { data, error } = await db
              .from('tasks')
              .select(TASK_COLUMNS)
              .in('id', candidateIds)
              .not('status', 'in', '(done,cancelled)')
              .is('deleted_at', null)
              .limit(limit);
            if (error) throw new Error(error.message);
            candidates = data ?? [];
            if (candidates.length) basis = 'work_tag';
          }
        }
      }

      if (!candidates.length) {
        const { data, error } = await db
          .from('tasks')
          .select(TASK_COLUMNS)
          .not('backlog_rank', 'is', null)
          .not('status', 'in', '(done,cancelled)')
          .is('deleted_at', null)
          .order('backlog_rank', { ascending: true })
          .limit(limit);
        if (error) throw new Error(error.message);
        candidates = data ?? [];
        if (candidates.length) basis = 'backlog';
      }

      if (!candidates.length) return { basis: 'none', n: 0 };
      return cleanPayload({ basis, n: candidates.length, candidates });
    }
    case 'search_schema': {
      const a = args as { query?: unknown };
      const query = typeof a.query === 'string' ? a.query : '';
      return cleanPayload(searchSchema(query));
    }
    case 'query_rows': {
      const a = args as {
        table?: unknown;
        select?: unknown;
        filters?: unknown;
        orderBy?: unknown;
        ascending?: unknown;
        limit?: unknown;
      };
      assertAllowedTable(a.table);
      let q = db
        .from(a.table)
        .select(typeof a.select === 'string' && a.select ? a.select : '*');

      const safeFilters = coerceFilters(a.filters);
      if (safeFilters.length) q = applyFilters(q, safeFilters);

      if (typeof a.orderBy === 'string' && a.orderBy) {
        q = q.order(a.orderBy, { ascending: coerceBoolean(a.ascending, true) });
      }

      const lim = coerceInt(a.limit, 8);
      q = q.limit(Math.min(lim, 40));

      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return { rows: cleanPayload(data ?? []), count: data?.length ?? 0 };
    }
    case 'insert_row': {
      const a = args as { table?: unknown; reason?: unknown };
      assertAllowedTable(a.table);
      const since = new Date().toISOString();
      const { data, error } = await db
        .from(a.table)
        .insert(coerceValues(args) as never)
        .select();
      if (error) throw new Error(error.message);
      await stampAssistantMoments(db, a.table, data, a.reason, since);
      const rematerialized =
        a.table === 'routines'
          ? await rematerializeRoutinesWindow(db, deps.timezone)
          : {};
      return { inserted: cleanPayload(data ?? []), ...rematerialized };
    }
    case 'update_rows': {
      const a = args as {
        table?: unknown;
        filters?: unknown;
        reason?: unknown;
      };
      assertAllowedTable(a.table);
      const since = new Date().toISOString();
      let q = db.from(a.table).update(coerceValues(args) as never);
      q = applyFilters(q, coerceFilters(a.filters));
      const { data, error } = await q.select();
      if (error) throw new Error(error.message);
      await stampAssistantMoments(db, a.table, data, a.reason, since);
      const rematerialized =
        a.table === 'routines'
          ? await rematerializeRoutinesWindow(db, deps.timezone)
          : {};
      return {
        updated: cleanPayload(data ?? []),
        count: data?.length ?? 0,
        ...rematerialized,
      };
    }
    case 'delete_rows': {
      const a = args as { table?: unknown; filters?: unknown };
      assertAllowedTable(a.table);
      // Occurrences reference their routine (events_routine_id_fkey, no
      // cascade) and are history worth keeping, so routines are never
      // deleted — say what to do instead of surfacing a raw 23503.
      if (a.table === 'routines') {
        throw new Error(
          'Routines are not deleted. To remove one, call update_rows on routines with values { active: false }: its not-yet-started occurrences are dropped and past ones stay as history.'
        );
      }
      let q = db.from(a.table).delete();
      q = applyFilters(q, coerceFilters(a.filters));
      const { data, error } = await q.select();
      if (error) throw new Error(error.message);
      return { deleted: cleanPayload(data ?? []), count: data?.length ?? 0 };
    }
    case 'call_rpc': {
      const a = args as unknown as CallRpcArgs;
      const { data, error } = await db.rpc(a.name, a.args || {});
      if (error) throw new Error(error.message);
      return { result: cleanPayload(data) };
    }
    case 'materialize_routines': {
      const a = args as { from?: unknown; to?: unknown };
      const timeZone = deps.timezone || DEFAULT_ROUTINE_TIMEZONE;
      // Defaults match the cron's window — literally the same helper,
      // defaultWindow/defaultWindowEnd in ../routines/materialize.ts — rather
      // than "now": "now" as a
      // default `from` drops everything earlier today (e.g. a 'morning'
      // routine, planned at 08:00, called at 15:00), and offsetting `to` by
      // exactly 7 days from that instant left the 8th day half-materialized.
      // Both explicit and defaulted bounds are snapped to local-day start so
      // a time component can't shift the window by a few hours relative to the
      // day-grained dedup (events.routine_day) this module and materialize.ts
      // use. A bound without an offset is read as a local day first
      // (parseWindowBound).
      //
      // Unparseable bounds are rejected BEFORE being snapped: localDayStart
      // goes through Intl.DateTimeFormat.formatToParts, which throws
      // `RangeError: Invalid time value` on an Invalid Date instead of
      // returning NaN — so snapping first made the NaN guard below dead code
      // and surfaced that opaque RangeError to the model rather than this
      // message.
      const rawFrom =
        typeof a.from === 'string' && a.from
          ? parseWindowBound(a.from, timeZone)
          : new Date();
      // Null when the model didn't pass `to`: the default window is derived
      // from the SNAPPED `from` below, so there is nothing to parse or
      // NaN-check on that path.
      const rawTo =
        typeof a.to === 'string' && a.to
          ? parseWindowBound(a.to, timeZone)
          : null;
      if (
        Number.isNaN(rawFrom.getTime()) ||
        (rawTo && Number.isNaN(rawTo.getTime()))
      ) {
        throw new Error(
          'materialize_routines requires a valid from < to window'
        );
      }
      const from = localDayStart(rawFrom, timeZone);
      const to = rawTo
        ? localDayStart(rawTo, timeZone)
        : defaultWindowEnd(from, timeZone);
      if (to.getTime() <= from.getTime()) {
        throw new Error(
          'materialize_routines requires a valid from < to window'
        );
      }
      const MAX_WINDOW_DAYS = 90;
      if (to.getTime() - from.getTime() > MAX_WINDOW_DAYS * 86400000) {
        throw new Error(
          `materialize_routines window cannot exceed ${MAX_WINDOW_DAYS} days`
        );
      }

      // Same read-plan-insert sequence the daily cron runs
      // (supabase/functions/routine-events), shared so the two can't drift.
      const { created, skipped, total_planned } = await materializeRoutines(
        db,
        { from, to, timeZone }
      );
      return { created, skipped, total_planned };
    }
    case 'set_routine_status': {
      const a = args as { event_id?: unknown; status?: unknown };
      if (typeof a.event_id !== 'string' || !a.event_id) {
        throw new Error('set_routine_status requires event_id');
      }
      if (
        typeof a.status !== 'string' ||
        !(ROUTINE_STATUSES as readonly string[]).includes(a.status)
      ) {
        throw new Error(
          `set_routine_status requires status to be one of ${ROUTINE_STATUSES.join(', ')}`
        );
      }
      const { data, error } = await db
        .from('events')
        .update({ routine_status: a.status })
        .eq('id', a.event_id)
        .eq('event_type', 'routine')
        .select()
        .single();
      if (error) throw new Error(error.message);
      return { updated: cleanPayload(data) };
    }
    case 'recall_oversight_notes': {
      const a = args as { since?: unknown; limit?: unknown };
      const since =
        typeof a.since === 'string'
          ? a.since
          : new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
      const lim = Math.min(coerceInt(a.limit, 10), 25);
      const { data, error } = await db
        .from('oversight_notes')
        .select(
          'summary,entity_refs,severity,window_start,window_end,created_at'
        )
        .gt('created_at', since)
        .order('created_at', { ascending: false })
        .limit(lim);
      if (error) throw new Error(error.message);
      return { notes: cleanPayload(data ?? []) };
    }
    case 'get_weather_forecast': {
      const a = args as { date?: unknown };
      const date = typeof a.date === 'string' ? a.date : undefined;

      if (!deps.resolveWeatherLocation || !deps.fetchForecast) {
        return { error: 'weather is not configured on this host' };
      }
      const location = await deps.resolveWeatherLocation();
      if (!location) {
        return { error: 'no weather location configured yet' };
      }
      const timezone = deps.weatherTimezone ?? deps.timezone ?? 'UTC';
      const forecast = await deps.fetchForecast(
        location.latitude,
        location.longitude,
        timezone
      );

      if (!date) {
        const days = forecast.days.map((d) => ({
          date: d.date,
          condition: wmoLabel(d.weatherCode),
          tempMin: d.tempMin,
          tempMax: d.tempMax,
          precipitationProbabilityMax: d.precipitationProbabilityMax,
        }));
        return { location, timezone, days };
      }

      const day = getDayForecast(forecast, date);
      const hours = getHoursForDate(forecast, date);
      const dryWindows: (DryWindow & { startTime: string; endTime: string })[] =
        hours.length
          ? findDryWindows(hours).map((w) => ({
              ...w,
              startTime: hours[w.startIndex].time,
              endTime: hours[w.endIndex + 1]?.time ?? `${date}T24:00`,
            }))
          : [];
      // When `date` is today (in the host's timezone), clothing advice is
      // for what's left of the day, not hours already past — same recorte
      // as the digest block (telegram-notify/index.ts's buildWeatherBlock),
      // so a question asked today doesn't get told "casaco" because of a
      // 05:00 low that's already over.
      let clothingHours = hours;
      if (hours.length && date === localDateKey(new Date(), timezone)) {
        const nowKey = localHourKey(new Date(), timezone);
        const nowIndex = hours.findIndex((h) => h.time === nowKey);
        if (nowIndex >= 0) clothingHours = hours.slice(nowIndex);
      }
      const clothing = clothingAdvice(
        clothingHours,
        clothingHours.some((h) => isRainProbable(h.precipitationProbability))
      );

      return {
        location,
        timezone,
        requestedDate: date,
        day,
        hours: hours.map((h) => ({
          time: h.time,
          temperature: h.temperature,
          precipitationProbability: h.precipitationProbability,
        })),
        dryWindows,
        clothingAdvice: clothing,
      };
    }
    default:
      throw new Error(`Unknown tool "${name}"`);
  }
}

export function describeAction(
  name: string,
  args: Record<string, unknown>
): string {
  return `${name}(${JSON.stringify(args)})`;
}
