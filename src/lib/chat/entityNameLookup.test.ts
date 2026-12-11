import { describe, it, expect } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { attachEntityNames, entityTableFor } from './entityNameLookup';
import type { MomentRow } from './changeWatcher';

function moment(overrides: Partial<MomentRow>): MomentRow {
  return {
    id: 'm1',
    moment_type: 'status',
    value: 'done',
    previous_value: 'todo',
    authored_by: 'user',
    created_at: '2026-01-01T00:00:00Z',
    task_id: null,
    section_id: null,
    project_id: null,
    routine_id: null,
    event_id: null,
    ...overrides,
  };
}

// Minimal fake of the client surface attachEntityNames actually calls —
// client.from(table).select('id, name').in('id', ids) — keyed by table so
// each test can seed only the tables it needs, same style as
// momentFeed.test.ts's FakeChannel/FakeRealtimeClient.
function fakeClient(
  rowsByTable: Record<string, { id: string; name: string }[]>
) {
  return {
    from(table: string) {
      return {
        select(_cols: string) {
          return {
            in(_col: string, ids: string[]) {
              const rows = (rowsByTable[table] ?? []).filter((r) =>
                ids.includes(r.id)
              );
              return Promise.resolve({ data: rows, error: null });
            },
          };
        },
      };
    },
  } as unknown as SupabaseClient;
}

describe('entityTableFor', () => {
  it('maps each entity column to its table', () => {
    expect(entityTableFor(moment({ task_id: 't1' }))).toBe('tasks');
    expect(entityTableFor(moment({ section_id: 's1' }))).toBe('sections');
    expect(entityTableFor(moment({ project_id: 'p1' }))).toBe('projects');
    expect(entityTableFor(moment({ routine_id: 'r1' }))).toBe('routines');
    expect(entityTableFor(moment({ event_id: 'e1' }))).toBe('events');
  });

  it('is null when no entity column is set', () => {
    expect(entityTableFor(moment({}))).toBeNull();
  });
});

describe('attachEntityNames', () => {
  it('looks up the entity name even for a soft-deleted/status-changed row', () => {
    // The whole point: these rows are exactly the ones EntityChip's
    // cached list queries (useTasks/useProjects/useSections) would no
    // longer contain — a direct table lookup by id still finds them,
    // since a soft delete only sets deleted_at.
    const client = fakeClient({
      tasks: [{ id: 'task-1', name: 'Write report' }],
    });
    return attachEntityNames(client, [
      moment({ moment_type: 'deleted', task_id: 'task-1' }),
    ]).then((rows) => {
      expect(rows[0].entity_name).toBe('Write report');
    });
  });

  it('is null when the lookup finds nothing', () => {
    const client = fakeClient({ tasks: [] });
    return attachEntityNames(client, [moment({ task_id: 'ghost' })]).then(
      (rows) => {
        expect(rows[0].entity_name).toBeNull();
      }
    );
  });

  it('batches one lookup per table across a mixed batch', () => {
    const client = fakeClient({
      tasks: [{ id: 'task-1', name: 'Task A' }],
      projects: [{ id: 'proj-1', name: 'Project A' }],
    });
    return attachEntityNames(client, [
      moment({ task_id: 'task-1' }),
      moment({ project_id: 'proj-1' }),
    ]).then((rows) => {
      expect(rows[0].entity_name).toBe('Task A');
      expect(rows[1].entity_name).toBe('Project A');
    });
  });
});
