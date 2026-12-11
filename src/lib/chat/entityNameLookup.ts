// Looks up each moment's entity name directly from its own table — not
// from the React Query caches EntityChip reads (useProjects/useTasks/
// useSections), which are filtered lists (done/cancelled projects,
// deleted_at IS NULL tasks/sections) that exclude the entity in exactly
// the cases that make a moment worth a nudge in the first place: a
// 'status' moment landing on done/cancelled, or a 'deleted' moment. A
// soft delete only sets deleted_at, so the row (and its name) is still
// there to be queried directly; same for a status move to done/cancelled.
//
// Kept in its own module, free of the Supabase client singleton
// (useDbChangeFeed.ts's `supabase` import), so this can be unit-tested
// against a fake client instead of needing real env vars — importing
// anything that drags in ../supabaseClient.ts at module load time blows
// up outside a configured environment.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { MomentRow } from './changeWatcher';

const ENTITY_TABLES = [
  'tasks',
  'sections',
  'projects',
  'routines',
  'events',
] as const;
type EntityTable = (typeof ENTITY_TABLES)[number];

export function entityTableFor(row: MomentRow): EntityTable | null {
  if (row.task_id) return 'tasks';
  if (row.section_id) return 'sections';
  if (row.project_id) return 'projects';
  if (row.routine_id) return 'routines';
  if (row.event_id) return 'events';
  return null;
}

function entityIdFor(row: MomentRow): string | null {
  return (
    row.task_id ??
    row.section_id ??
    row.project_id ??
    row.routine_id ??
    row.event_id
  );
}

export async function attachEntityNames(
  client: SupabaseClient,
  rows: MomentRow[]
): Promise<MomentRow[]> {
  const idsByTable: Record<EntityTable, Set<string>> = {
    tasks: new Set(),
    sections: new Set(),
    projects: new Set(),
    routines: new Set(),
    events: new Set(),
  };
  for (const row of rows) {
    const table = entityTableFor(row);
    const id = entityIdFor(row);
    if (table && id) idsByTable[table].add(id);
  }

  const namesByTable: Partial<Record<EntityTable, Map<string, string>>> = {};
  await Promise.all(
    ENTITY_TABLES.map(async (table) => {
      const ids = Array.from(idsByTable[table]);
      if (!ids.length) return;
      const { data } = await client
        .from(table)
        .select('id, name')
        .in('id', ids);
      namesByTable[table] = new Map(
        (data ?? []).map((row) => [row.id as string, row.name as string])
      );
    })
  );

  return rows.map((row) => {
    const table = entityTableFor(row);
    const id = entityIdFor(row);
    const entity_name =
      table && id ? (namesByTable[table]?.get(id) ?? null) : null;
    return { ...row, entity_name };
  });
}
