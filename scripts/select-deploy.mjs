// Decides what .github/workflows/supabase-deploy.yml has to ship, from the
// files changed since the last deployed release.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FUNCTIONS_DIR = 'supabase/functions';
// Affect how every function is bundled or served, without being imported.
const GLOBAL_FILES = [
  'supabase/config.toml',
  `${FUNCTIONS_DIR}/_shared/import_map.json`,
];
const IMPORT_RE = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g;

export function relativeImports(source) {
  return [...source.matchAll(IMPORT_RE)].map((match) => match[1]);
}

/** Every repo file reachable from `entry` through relative imports. */
export function importClosure(entry, readSource) {
  const seen = new Set();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readSource(file);
    if (source === null) continue;
    for (const specifier of relativeImports(source)) {
      queue.push(path.posix.join(path.posix.dirname(file), specifier));
    }
  }
  return seen;
}

/**
 * `changed` is null when there is no trustworthy base to diff against: then
 * everything ships.
 */
export function selectDeploy({ changed, functions, readSource }) {
  const everything =
    changed === null || changed.some((file) => GLOBAL_FILES.includes(file));
  const migrations =
    changed === null ||
    changed.some((file) => /^supabase\/migrations\/.+\.sql$/.test(file));

  const affected = functions.filter((name) => {
    if (everything) return true;
    const dir = `${FUNCTIONS_DIR}/${name}/`;
    const closure = importClosure(`${dir}index.ts`, readSource);
    return changed.some(
      (file) =>
        closure.has(file) ||
        (file.startsWith(dir) && !/(\.md|\.test\.ts)$/.test(file))
    );
  });

  return { migrations, functions: affected };
}

function changedSince(base) {
  if (!base) return null;
  try {
    const out = execFileSync(
      'git',
      ['diff', '--name-only', '--no-renames', base, 'HEAD'],
      {
        encoding: 'utf8',
      }
    );
    return out.split('\n').filter(Boolean);
  } catch {
    // Base commit no longer exists (history rewrite).
    return null;
  }
}

function main() {
  const functions = readdirSync(FUNCTIONS_DIR, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(`${FUNCTIONS_DIR}/${entry.name}/index.ts`)
    )
    .map((entry) => entry.name)
    .sort();
  const base = process.env.DEPLOY_ALL === 'true' ? '' : process.env.DEPLOY_BASE;
  const result = selectDeploy({
    changed: changedSince(base),
    functions,
    readSource: (file) =>
      existsSync(file) ? readFileSync(file, 'utf8') : null,
  });

  const lines = [
    `migrations=${result.migrations}`,
    `functions=${result.functions.join(' ')}`,
    `any=${result.migrations || result.functions.length > 0}`,
  ];
  process.stdout.write(`base=${base || '(none)'}\n${lines.join('\n')}\n`);
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
