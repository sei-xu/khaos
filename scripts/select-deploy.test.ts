import { describe, expect, it } from 'vitest';

import { relativeImports, selectDeploy } from './select-deploy.mjs';

const sources: Record<string, string> = {
  'supabase/functions/bot/index.ts': "import { a } from '../_shared/a.ts';",
  'supabase/functions/cron/index.ts':
    "import {\n  b,\n} from '../../../src/lib/b.ts';",
  'supabase/functions/_shared/a.ts':
    "export * from '../../../src/lib/deep.ts';",
  'src/lib/b.ts': 'export const b = 1;',
  'src/lib/deep.ts': 'export const deep = 1;',
};

const select = (changed: string[] | null) =>
  selectDeploy({
    changed,
    functions: ['bot', 'cron'],
    readSource: (file: string) => sources[file] ?? null,
  });

describe('relativeImports', () => {
  it('reads static, re-export, side-effect and dynamic imports, skipping packages', () => {
    const source = `
      import x from './x.ts';
      export { y } from "../y.ts";
      import './side.ts';
      await import('./lazy.ts');
      import z from 'npm:zed';
    `;
    expect(relativeImports(source)).toEqual([
      './x.ts',
      '../y.ts',
      './side.ts',
      './lazy.ts',
    ]);
  });
});

describe('selectDeploy', () => {
  it('ships nothing for unrelated changes', () => {
    expect(select(['src/App.tsx', 'docs/backlog.md'])).toEqual({
      migrations: false,
      functions: [],
    });
  });

  it('pushes migrations only when a .sql migration changed', () => {
    expect(select(['supabase/migrations/1_x.sql'])).toEqual({
      migrations: true,
      functions: [],
    });
  });

  it('follows the import graph through _shared into src', () => {
    expect(select(['src/lib/deep.ts']).functions).toEqual(['bot']);
    expect(select(['src/lib/b.ts']).functions).toEqual(['cron']);
    expect(select(['supabase/functions/_shared/a.ts']).functions).toEqual([
      'bot',
    ]);
  });

  it('ships a function for its own files, but not for its README or tests', () => {
    expect(select(['supabase/functions/cron/asset.json']).functions).toEqual([
      'cron',
    ]);
    expect(
      select([
        'supabase/functions/cron/README.md',
        'supabase/functions/cron/x.test.ts',
      ]).functions
    ).toEqual([]);
  });

  it('ships every function when config or the import map changes', () => {
    for (const file of [
      'supabase/config.toml',
      'supabase/functions/_shared/import_map.json',
    ]) {
      expect(select([file])).toEqual({
        migrations: false,
        functions: ['bot', 'cron'],
      });
    }
  });

  it('ships everything without a base to diff against', () => {
    expect(select(null)).toEqual({
      migrations: true,
      functions: ['bot', 'cron'],
    });
  });
});
