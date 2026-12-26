// Browser binding for the chat agent's database tools.
//
// All the actual logic — tool schemas, argument coercion, the executor —
// lives in toolsCore.ts, which is dependency-free so the Telegram bot Edge
// Function (Deno) can share it. This file just injects the app's own Supabase
// client and schema-search function, and re-exports everything the rest of the
// app imported from here before the split, so call sites are unchanged.
import { createKhaosClient } from '../supabaseClient';
import { searchSchema } from './schemaSearch';
import { DEFAULT_ROUTINE_TIMEZONE } from '../routines/occurrences';
import { executeTool as coreExecuteTool } from './toolsCore';
import { weatherLocationApi } from '../api/weather';
import { fetchForecast } from '../weather/forecast';
import { getTimezone } from '../timezone';

// A separate client instance (same project, same anon key — the app has no
// auth session to desync) that tags every request with
// `x-khaos-author: assistant`, so insert_moment() (see the migration
// alongside this change) can stamp authored_by correctly on the INSERT
// itself instead of racing a later UPDATE. Every write this module makes is
// the assistant acting on a tool call, so the header is global to this
// client rather than per-call. A distinct `auth.storageKey` keeps it from
// sharing supabase-js's default storage key with the app's main client
// (supabaseClient.ts) — otherwise supabase-js logs "Multiple GoTrueClient
// instances detected in the same browser context". The rest of the auth
// machinery is switched off because this client only exists to carry the
// header: with it on, it keeps a token-refresh timer alive for a session it
// never has, and would race the main client to consume an auth callback out
// of the URL the day a login exists.
const assistantDb = createKhaosClient({
  auth: {
    storageKey: 'khaos-assistant',
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: { headers: { 'x-khaos-author': 'assistant' } },
});

export function executeTool(
  rawName: string,
  args: Record<string, unknown>
): Promise<unknown> {
  return coreExecuteTool(
    {
      db: assistantDb,
      searchSchema,
      resolveWeatherLocation: () => weatherLocationApi.resolve(),
      fetchForecast,
      weatherTimezone: getTimezone(),
      // Fixed, not the device's getTimezone(): the routine grid is a
      // property of the owner's calendar (routine_day, the dedup key, is
      // the local day in this zone), not of whichever device happens to
      // call this tool — see DEFAULT_ROUTINE_TIMEZONE's comment.
      timezone: DEFAULT_ROUTINE_TIMEZONE,
    },
    rawName,
    args
  );
}

export {
  ALLOWED_TABLES,
  READ_TOOL_DEFINITIONS,
  WRITE_TOOL_DEFINITIONS,
  OVERSIGHT_TOOL_DEFINITIONS,
  ROUTINE_TOOL_DEFINITIONS,
  TOOL_DEFINITIONS,
  READ_TOOLS,
  WRITE_TOOLS,
  OVERSIGHT_TOOLS,
  ROUTINE_TOOLS,
  normalizeToolName,
  coerceFilters,
  coerceValues,
  describeAction,
} from './toolsCore';

export type {
  AllowedTable,
  RowFilter,
  ToolDeps,
  SearchSchemaArgs,
  QueryRowsArgs,
  InsertRowArgs,
  UpdateRowsArgs,
  DeleteRowsArgs,
  CallRpcArgs,
} from './toolsCore';
