// Browser binding for the chat agent's database tools.
//
// All the actual logic — tool schemas, argument coercion, the executor —
// lives in toolsCore.ts, which is dependency-free so the Telegram bot Edge
// Function (Deno) can share it. This file just injects the app's own Supabase
// client and schema-search function, and re-exports everything the rest of the
// app imported from here before the split, so call sites are unchanged.
import { supabase } from '../supabaseClient';
import { searchSchema } from './schemaSearch';
import { DEFAULT_ROUTINE_TIMEZONE } from '../routines/occurrences';
import { executeTool as coreExecuteTool } from './toolsCore';
import { weatherLocationApi } from '../api/weather';
import { fetchForecast } from '../weather/forecast';
import { getTimezone } from '../timezone';

export function executeTool(
  rawName: string,
  args: Record<string, unknown>
): Promise<unknown> {
  return coreExecuteTool(
    {
      db: supabase,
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
