import { afterEach, describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { materializeRoutines } from '../routines/materialize';
import { executeTool, type ToolDeps } from './toolsCore';

vi.mock('../routines/materialize.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  materializeRoutines: vi.fn(async () => ({
    created: 0,
    skipped: 0,
    errors: 0,
    total_planned: 0,
  })),
}));

const materialize = vi.mocked(materializeRoutines);

// Every builder method returns the builder; awaiting it yields one saved row.
function fakeDeps() {
  const calls: string[] = [];
  const builder: Record<string, unknown> = {};
  for (const m of [
    'insert',
    'update',
    'delete',
    'select',
    'filter',
    'gte',
    'eq',
    'is',
    'in',
  ])
    builder[m] = () => {
      calls.push(m);
      return builder;
    };
  builder.then = (resolve: (v: unknown) => unknown) =>
    resolve({ data: [{ id: 'r1' }], error: null });
  const deps: ToolDeps = {
    db: { from: () => builder } as unknown as SupabaseClient,
    searchSchema: () => null,
    timezone: 'America/Sao_Paulo',
  };
  return { deps, calls };
}

afterEach(() => {
  materialize.mockClear();
  vi.restoreAllMocks();
});

describe('routine writes by the assistant', () => {
  it('refuses delete_rows on routines without touching the database', async () => {
    const { deps, calls } = fakeDeps();
    await expect(
      executeTool(deps, 'delete_rows', {
        table: 'routines',
        filters: [{ column: 'id', operator: 'eq', value: 'r1' }],
      })
    ).rejects.toThrow(/active: false/);
    expect(calls).not.toContain('delete');
  });

  it.each([
    ['insert_row', 'inserted'],
    ['update_rows', 'updated'],
  ])(
    '%s reports the saved row when rematerialization fails',
    async (tool, key) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      materialize.mockRejectedValueOnce(new Error('network down'));
      const { deps } = fakeDeps();
      const result = (await executeTool(deps, tool, {
        table: 'routines',
        values: { name: 'Gym' },
        filters: [{ column: 'id', operator: 'eq', value: 'r1' }],
      })) as Record<string, unknown>;
      expect(result[key]).toHaveLength(1);
      expect(result.rematerialize_error).toMatch(
        /do not repeat.*network down/i
      );
    }
  );
});

describe('materialize_routines window bounds', () => {
  it.each([
    ['2026-11-10', '2026-11-17'],
    ['2026-11-10T00:00:00', '2026-11-17T00:00'],
    ['2026-11-10T00:00:00-03:00', '2026-11-17T00:00:00-03:00'],
  ])('reads %s .. %s as Sao Paulo days', async (from, to) => {
    const { deps } = fakeDeps();
    await executeTool(deps, 'materialize_routines', { from, to });
    const options = materialize.mock.calls[0][1];
    expect(options.from.toISOString()).toBe('2026-11-10T03:00:00.000Z');
    expect(options.to.toISOString()).toBe('2026-11-17T03:00:00.000Z');
  });
});
