// Versionamento pela CI (docs do repositório, "Versionamento"). Node puro, sem dependência.
//
//   node scripts/release.mjs release        CI, push na main: se há linha de release sob
//                                           `## Não lançado`, grava `release: X.Y.Z` + tag vX.Y.Z.
//   node scripts/release.mjs check <base>   CI, PR: mudança em src/ exige entrada nova sob
//                                           `## Não lançado` (a linha de release não é exigida).
//
// A linha de release é `> **Release: patch.**` (ou `minor`, `major`); vale o maior nível.

import { execFileSync, execSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const CHANGELOG = "docs/history/CHANGELOG.md";
const PACKAGE = "package.json";
const LOCKFILE = "package-lock.json";
const LEVELS = ["patch", "minor", "major"];
const RELEASE_LINE_RE = /^>[ \t]*\*\*Release:[ \t]*(patch|minor|major)\.\*\*/;
// Inclui a linha da regra antiga (`Versão: MAJOR`): ignorá-la lançaria uma quebra como patch/minor.
const RELEASE_LIKE_RE = /^>[ \t]*\**[ \t]*(Release\b|Versão:[ \t]*MAJOR)/i;
const FENCE_RE = /^[ \t]*(```|~~~)/;
const MAX_ATTEMPTS = 5;

/** Linhas de `## Não lançado` (até o próximo `## `), fora de blocos de código; `null` se não há. */
export function unreleasedSection(changelog) {
  let inFence = false;
  let start = -1;
  let inSection = false;
  const body = [];
  changelog.split("\n").forEach((line, index) => {
    if (FENCE_RE.test(line)) inFence = !inFence;
    else if (!inFence && /^## /.test(line)) {
      inSection = /^## Não lançado[ \t]*$/.test(line);
      if (inSection) {
        if (start !== -1) throw new Error(`${CHANGELOG}: há mais de um "## Não lançado"; junte as seções`);
        start = index;
      }
      return;
    }
    if (inSection) body.push({ text: line.trimEnd(), code: inFence || FENCE_RE.test(line) });
  });
  return start === -1 ? null : { start, body };
}

/** Maior nível entre as linhas de release da seção; `null` se não há nenhuma. Linha malformada é erro. */
export function releaseLevel(changelog) {
  let level = -1;
  for (const { text, code } of unreleasedSection(changelog)?.body ?? []) {
    if (code) continue;
    const match = RELEASE_LINE_RE.exec(text);
    if (match) level = Math.max(level, LEVELS.indexOf(match[1]));
    else if (RELEASE_LIKE_RE.test(text)) {
      throw new Error(`${CHANGELOG}: linha de release malformada ("${text}"); use "> **Release: patch.**", minor ou major`);
    }
  }
  return level === -1 ? null : LEVELS[level];
}

/** `true` se `after` tem, em `## Não lançado`, texto que `before` não tinha (linha de release e título não contam). */
export function addsEntry(before, after) {
  const entries = (changelog) =>
    (unreleasedSection(changelog)?.body ?? [])
      .filter(({ text, code }) => text.trim() !== "" && (code || (!RELEASE_LINE_RE.test(text) && !/^#/.test(text))))
      .map(({ text }) => text);
  const seen = new Map();
  for (const line of entries(before)) seen.set(line, (seen.get(line) ?? 0) + 1);
  return entries(after).some((line) => {
    const left = seen.get(line) ?? 0;
    seen.set(line, left - 1);
    return left <= 0;
  });
}

export function nextVersion(version, level) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match || !LEVELS.includes(level)) throw new Error(`não sei calcular a versão: "${version}" + "${level}"`);
  const [major, minor, patch] = match.slice(1).map(Number);
  if (level === "major") return `${major + 1}.0.0`;
  if (level === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function retitle(changelog, version, date) {
  const section = unreleasedSection(changelog);
  if (!section) throw new Error(`${CHANGELOG} sem "## Não lançado"`);
  const lines = changelog.split("\n");
  lines[section.start] = `## ${version} — ${date}`;
  return lines.join("\n");
}

function swapVersion(line, version) {
  return line.replace(/("version":\s*)"[^"]*"/, `$1"${version}"`);
}

/** Troca só o `"version"` de primeiro nível; o resto do arquivo fica byte a byte. */
export function setPackageVersion(text, version) {
  const lines = text.split("\n");
  const top = lines.findIndex((line) => /^ {2}"version":/.test(line));
  if (top === -1) throw new Error(`${PACKAGE} sem "version" de primeiro nível`);
  lines[top] = swapVersion(lines[top], version);
  return lines.join("\n");
}

/** As duas ocorrências do próprio projeto (primeiro nível e `packages[""]`), nunca as de dependências. */
export function setLockVersion(text, version) {
  const lines = setPackageVersion(text, version).split("\n");
  const root = lines.findIndex((line) => /^ {4}"": \{\s*$/.test(line));
  for (let i = root + 1; root !== -1 && i < lines.length && !/^ {4}\}/.test(lines[i]); i++) {
    if (/^ {6}"version":/.test(lines[i])) {
      lines[i] = swapVersion(lines[i], version);
      break;
    }
  }
  return lines.join("\n");
}

function git(dir, ...args) {
  return execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
}

/**
 * Grava o release sobre o topo ATUAL da branch. Se a branch andou desde o commit que a CI
 * testou (`testedSha`), roda `verify` no topo antes. Commit e tag sobem num push atômico, sem
 * força: se alguém empurrou no meio, recomeça sobre o topo novo. Descarta o que houver na
 * árvore de trabalho (`reset --hard`): é para o checkout descartável da CI.
 */
export function release(dir, { testedSha, verify, remote = "origin", branch = "main", now = () => new Date(), beforePush } = {}) {
  const read = (file) => readFileSync(join(dir, file), "utf8");
  if (git(dir, "status", "--porcelain", "--untracked-files=no").trim() !== "") throw new Error("árvore de trabalho suja: não vou descartar mudanças");

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    git(dir, "fetch", "--tags", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`);
    git(dir, "reset", "--hard", `refs/remotes/${remote}/${branch}`);
    const tip = git(dir, "rev-parse", "HEAD").trim();

    const changelog = existsSync(join(dir, CHANGELOG)) ? read(CHANGELOG) : "";
    const level = releaseLevel(changelog);
    if (level === null) return { released: false };

    if (testedSha && tip !== testedSha && verify) {
      console.log(`a ${branch} andou desde ${testedSha}; conferindo ${tip} antes do release`);
      execSync(verify, { cwd: dir, stdio: "inherit" });
    }

    const pkg = read(PACKAGE);
    const version = nextVersion(JSON.parse(pkg).version, level);
    const tag = `v${version}`;
    if (git(dir, "tag", "--list", tag).trim() !== "") {
      throw new Error(`a tag ${tag} já existe e a ${branch} ainda tem linha de release: recuso duplicar a versão`);
    }

    const files = [PACKAGE, CHANGELOG];
    writeFileSync(join(dir, PACKAGE), setPackageVersion(pkg, version));
    writeFileSync(join(dir, CHANGELOG), retitle(changelog, version, now().toISOString().slice(0, 10)));
    if (existsSync(join(dir, LOCKFILE))) {
      writeFileSync(join(dir, LOCKFILE), setLockVersion(read(LOCKFILE), version));
      files.push(LOCKFILE);
    }
    const message = `release: ${version}`;
    git(dir, "add", "--", ...files);
    git(dir, "commit", "-m", message);
    git(dir, "tag", "-a", tag, "-m", message);

    beforePush?.();
    try {
      git(dir, "push", "--atomic", remote, `HEAD:refs/heads/${branch}`, `refs/tags/${tag}`);
      return { released: true, version };
    } catch (err) {
      git(dir, "tag", "-d", tag);
      git(dir, "fetch", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`);
      // A branch não andou: não é corrida (permissão, proteção de branch, rede), então falha alto.
      if (git(dir, "rev-parse", `refs/remotes/${remote}/${branch}`).trim() === tip) throw err;
      console.log(`push recusado porque a ${branch} andou; tentativa ${attempt} de ${MAX_ATTEMPTS}`);
    }
  }
  throw new Error(`a ${branch} andou em ${MAX_ATTEMPTS} tentativas seguidas; rode o workflow de novo`);
}

/** Erro (string) se o diff `base...HEAD` muda src/ sem entrada nova no changelog; `null` se está certo. */
export function check(dir, base) {
  const file = join(dir, CHANGELOG);
  const after = existsSync(file) ? readFileSync(file, "utf8") : "";
  releaseLevel(after); // linha malformada falha já no PR
  if (git(dir, "diff", "--name-only", "--no-renames", base, "HEAD", "--", "src/").trim() === "") return null;
  const existed = git(dir, "ls-tree", "--name-only", base, "--", CHANGELOG).trim() !== "";
  const before = existed ? git(dir, "show", `${base}:${CHANGELOG}`) : "";
  if (addsEntry(before, after)) return null;
  return `o PR altera src/ sem acrescentar entrada em "## Não lançado" de ${CHANGELOG} (entrada nova no topo da seção, logo abaixo do título).`;
}

function main([command, base]) {
  const dir = process.cwd();
  if (command === "check" && base) {
    const problem = check(dir, base);
    if (problem) throw new Error(problem);
    return;
  }
  if (command === "release") {
    if (!process.env.CI) throw new Error("o release só roda na CI (faz reset --hard e push na main)");
    const result = release(dir, { testedSha: process.env.TESTED_SHA, verify: process.env.RELEASE_VERIFY });
    console.log(result.released ? `release ${result.version} publicado` : 'sem linha de release em "## Não lançado": nada a fazer');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `released=${result.released}\n`);
    return;
  }
  throw new Error("uso: node scripts/release.mjs release | check <base>");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
