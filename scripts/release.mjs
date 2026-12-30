// Versionamento pela CI (CLAUDE.md, "Versioning"; cópia do hprj, onde estão os testes). Node puro, sem dependência.
//
//   node scripts/release.mjs check <base>   CI, PR: exige o bloco "## Changelog" na descrição e
//                                           recusa edição de CHANGELOG.md fora de entrada publicada.
//   node scripts/release.mjs release        CI, push na main: escreve no CHANGELOG.md os itens dos
//                                           PRs mergeados e, se algum pede, grava release e tag.
//   node scripts/release.mjs direct-push    CI, push na main: acusa commit que não veio de PR.
//
// A descrição do PR é texto não confiável: é lida do JSON do evento ou da API, nunca passa por
// shell, e entra no changelog só como itens de lista de uma linha.

import { execFileSync, execSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const CHANGELOG = "docs/history/CHANGELOG.md";
const SCRIPT = "scripts/release.mjs";
const PACKAGE = "package.json";
const LOCKFILE = "package-lock.json";
const LEVELS = ["patch", "minor", "major"];
const FENCE_RE = /^[ \t]*(```|~~~)/;
const VERSION_HEADING_RE = /^## (\d+\.\d+\.\d+)\b/;
const BLOCK_HEADING_RE = /^## Changelog[ \t]*$/;
const RELEASE_RE = /^Release:[ \t]*(patch|minor|major)\b(.*)$/;
const RELEASE_LIKE_RE = /^[ \t>*_-]*release\b[ \t*_]*:/i;
/** Commits que a própria CI grava (o PR mergeado por squash termina em " (#N)" e não casa). */
const CI_SUBJECT_RE = /^(release: \d+\.\d+\.\d+|changelog: #\d+(, #\d+)*)$/;
const BOT_EMAIL = "41898282+github-actions[bot]@users.noreply.github.com";
const MAX_ATTEMPTS = 5;

/** Linhas do markdown, cada uma marcada se está dentro (ou é cerca) de bloco de código. */
function markdownLines(text) {
  let inFence = false;
  return text.split("\n").map((line) => {
    const fence = FENCE_RE.test(line);
    const code = inFence || fence;
    if (fence) inFence = !inFence;
    return { line: line.replace(/\r$/, ""), code };
  });
}

/** As linhas de cada seção "## Changelog" da descrição (sem comentários HTML nem exemplos em código). */
function blockSections(body) {
  const sections = [];
  let current = null;
  for (const { line, code } of markdownLines(String(body ?? "").replace(/<!--[\s\S]*?-->/g, ""))) {
    if (!code && BLOCK_HEADING_RE.test(line)) sections.push((current = []));
    else if (!code && /^(#{1,6} |---\s*$|🤖)/u.test(line)) current = null;
    else current?.push(line);
  }
  return sections;
}

/**
 * O bloco da descrição: `{ items, level, reason }`. Lança se falta, se há dois, se há linha fora
 * do formato, nível inválido ou major sem explicação.
 */
export function parseBlock(body) {
  const sections = blockSections(body);
  if (sections.length !== 1) {
    throw new Error(sections.length === 0 ? 'a descrição do PR não tem a seção "## Changelog"' : 'a descrição tem mais de uma seção "## Changelog"');
  }
  const items = [];
  let level = null;
  let reason = "";
  let open = false;
  for (const line of sections[0]) {
    if (line.trim() === "") {
      open = false;
      continue;
    }
    const release = RELEASE_RE.exec(line.trimEnd());
    if (release) {
      if (level) throw new Error('mais de uma linha "Release:"');
      level = release[1];
      reason = release[2].replace(/^[\s—–:.,-]+/u, "").trim();
      if (level === "major" && !reason) throw new Error('major sem explicação: use "Release: major — o que quebra para quem já usa"');
      if (level !== "major" && reason) throw new Error(`linha de release inválida ("${line.trim().slice(0, 80)}")`);
      open = false;
      continue;
    }
    const item = /^[-*+][ \t]+(\S.*)$/.exec(line);
    if (item && !RELEASE_LIKE_RE.test(item[1])) {
      items.push(item[1].trim());
      open = true;
    } else if (RELEASE_LIKE_RE.test(line)) {
      throw new Error(`linha de release inválida ("${line.trim().slice(0, 80)}"); use "Release: patch", minor ou major`);
    } else if (open && /^[ \t]/.test(line)) {
      items[items.length - 1] += ` ${line.trim()}`;
    } else {
      throw new Error(`linha fora do formato no bloco "## Changelog" ("${line.trim().slice(0, 80)}")`);
    }
  }
  if (items.length === 0) throw new Error('o bloco "## Changelog" não tem nenhum item "- ..."');
  return { items, level, reason };
}

/** Leniente de propósito: qualquer "Release: major" no bloco impede o auto-merge, mesmo mal escrito. */
export function declaresMajor(body) {
  return blockSections(body).some((lines) => lines.some((line) => /^[ \t>*_-]*release[ \t*_]*:[ \t*_]*major\b/i.test(line)));
}

/** `{ start }` da seção "## Não lançado" (fora de blocos de código); `null` se não há. */
export function unreleasedSection(changelog) {
  let start = -1;
  markdownLines(changelog).forEach(({ line, code }, index) => {
    if (code || !/^## Não lançado[ \t]*$/.test(line)) return;
    if (start !== -1) throw new Error(`${CHANGELOG}: há mais de um "## Não lançado"; junte as seções`);
    start = index;
  });
  return start === -1 ? null : { start };
}

const marker = (number) => `<!-- pr:${number} -->`;

/** Itens dos PRs (em ordem de merge) no topo de "## Não lançado", o mais novo primeiro. */
export function addEntries(changelog, pulls) {
  const added = [...pulls].reverse().flatMap(({ number, items, reason }) => {
    const texts = [...(reason ? [`**Quebra:** ${reason}`] : []), ...items];
    return texts.map((text, i) => `- ${text.replaceAll("<!--", "&lt;!--")} (#${number})${i === 0 ? ` ${marker(number)}` : ""}`);
  });
  const lines = changelog.split("\n");
  const section = unreleasedSection(changelog);
  if (!section) {
    const first = markdownLines(changelog).findIndex(({ line, code }) => !code && line.startsWith("## "));
    const at = first === -1 ? lines.length : first;
    const before = lines.slice(0, at).join("\n").trimEnd();
    const rest = lines.slice(at).join("\n");
    return `${before}\n\n## Não lançado\n\n${added.join("\n")}\n${rest ? `\n${rest}` : ""}`;
  }
  const next = lines.slice(section.start + 1).findIndex((line) => line.trim() !== "");
  const content = next === -1 ? lines.length : section.start + 1 + next;
  const glue = /^- /.test(lines[content] ?? "") ? [] : [""];
  lines.splice(section.start + 1, content - section.start - 1, "", ...added, ...glue);
  return lines.join("\n");
}

/** O que um PR não pode mudar no changelog: tudo antes da primeira versão publicada, e quais versões existem. */
function protectedParts(changelog) {
  const lines = markdownLines(changelog);
  const versions = lines.flatMap(({ line, code }) => (!code && VERSION_HEADING_RE.exec(line)?.[1]) || []);
  const first = lines.findIndex(({ line, code }) => !code && VERSION_HEADING_RE.test(line));
  const head = lines.slice(0, first === -1 ? lines.length : first).map(({ line }) => line);
  return JSON.stringify([head.join("\n").trimEnd(), versions]);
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

function scanBase(dir) {
  const released = git(dir, "log", "--first-parent", "-1", "--format=%H", "-E", "--all-match",
    "--grep=^release: [0-9]+\\.[0-9]+\\.[0-9]+$", "--grep=^Release-By: ci$", "HEAD").trim();
  if (released) return released;
  // Antes do primeiro release por aqui: a partir do commit que trouxe este script (ele incluído).
  const adopted = git(dir, "log", "--first-parent", "--diff-filter=A", "--format=%H", "HEAD", "--", SCRIPT).trim().split("\n").pop();
  return adopted ? `${adopted}^` : null;
}

/** Commits de PR com bloco inválido que o último release deixou para trás, anotados nele. */
function pendingCommits(dir, base) {
  if (!base || base.endsWith("^")) return [];
  const shas = git(dir, "log", "-1", "--format=%(trailers:key=Changelog-Pending,valueonly)", base).split(/\s+/).filter(Boolean);
  return shas.map((sha) => readCommits(dir, "-1", sha)[0]);
}

function readCommits(dir, ...range) {
  const out = git(dir, "log", "--first-parent", "--format=%H%x09%ae%x09%s", ...range);
  return out.split("\n").filter(Boolean).map((line) => {
    const [sha, email, ...subject] = line.split("\t");
    return { sha, email, subject: subject.join("\t") };
  });
}

function commitsSince(dir, base) {
  return [...pendingCommits(dir, base), ...readCommits(dir, "--reverse", base ? `${base}..HEAD` : "HEAD")];
}

/**
 * Escreve no changelog, sobre o topo ATUAL da branch, os itens dos PRs mergeados que ainda não
 * estão lá (marcador `<!-- pr:N -->`) e, se algum pede release, grava `release: X.Y.Z` e a tag.
 * A varredura parte do último release gravado aqui, então um run cancelado ou que falhou não
 * perde entrada, e reexecutar não duplica. Se a branch andou desde o commit que a CI testou
 * (`testedSha`), roda `verify` antes de um release. Push atômico, sem força: se alguém empurrou
 * no meio, recomeça. Descarta a árvore de trabalho (`reset --hard`): é para o checkout da CI.
 */
export async function release(dir, { pullFor, testedSha, verify, remote = "origin", branch = "main", now = () => new Date(), beforePush } = {}) {
  const read = (file) => readFileSync(join(dir, file), "utf8");
  if (git(dir, "status", "--porcelain", "--untracked-files=no").trim() !== "") throw new Error("árvore de trabalho suja: não vou descartar mudanças");
  const pulls = new Map();

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    git(dir, "fetch", "--tags", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`);
    git(dir, "reset", "--hard", `refs/remotes/${remote}/${branch}`);
    const tip = git(dir, "rev-parse", "HEAD").trim();
    const changelog = existsSync(join(dir, CHANGELOG)) ? read(CHANGELOG) : "# Changelog\n";

    const added = [];
    const invalid = [];
    const pending = [];
    const seen = new Set();
    for (const { sha, subject } of commitsSince(dir, scanBase(dir))) {
      if (CI_SUBJECT_RE.test(subject)) continue;
      if (!pulls.has(sha)) pulls.set(sha, await pullFor(sha, subject));
      const pull = pulls.get(sha);
      if (!pull || seen.has(pull.number) || changelog.includes(marker(pull.number))) continue;
      seen.add(pull.number);
      try {
        added.push({ number: pull.number, ...parseBlock(pull.body) });
      } catch (err) {
        invalid.push(pull.number);
        pending.push(sha);
        console.log(`::error title=Changelog::PR #${pull.number} mergeado sem bloco válido (nada registrado; corrija a descrição e reexecute): ${err.message}`);
      }
    }
    const numbers = added.map(({ number }) => number);
    if (added.length === 0) return { released: false, added: numbers, invalid };

    let content = addEntries(changelog, added);
    const level = LEVELS[Math.max(...added.map((pull) => LEVELS.indexOf(pull.level)))] ?? null;
    const files = [CHANGELOG];
    let version;
    let message = `changelog: ${numbers.map((n) => `#${n}`).join(", ")}`;
    if (level) {
      if (testedSha && tip !== testedSha && verify) {
        console.log(`a ${branch} andou desde ${testedSha}; conferindo ${tip} antes do release`);
        execSync(verify, { cwd: dir, stdio: "inherit" });
      }
      const pkg = read(PACKAGE);
      version = nextVersion(JSON.parse(pkg).version, level);
      if (git(dir, "tag", "--list", `v${version}`).trim() !== "") throw new Error(`a tag v${version} já existe: recuso duplicar a versão`);
      content = retitle(content, version, now().toISOString().slice(0, 10));
      writeFileSync(join(dir, PACKAGE), setPackageVersion(pkg, version));
      files.push(PACKAGE);
      if (existsSync(join(dir, LOCKFILE))) {
        writeFileSync(join(dir, LOCKFILE), setLockVersion(read(LOCKFILE), version));
        files.push(LOCKFILE);
      }
      message = `release: ${version}`;
    }
    mkdirSync(dirname(join(dir, CHANGELOG)), { recursive: true });
    writeFileSync(join(dir, CHANGELOG), content);
    git(dir, "add", "--", ...files);
    git(dir, "commit", "-m", message, ...(version ? ["-m", ["Release-By: ci", ...(pending.length ? [`Changelog-Pending: ${pending.join(" ")}`] : [])].join("\n")] : []));
    const refs = [`HEAD:refs/heads/${branch}`];
    if (version) {
      git(dir, "tag", "-a", `v${version}`, "-m", message);
      refs.push(`refs/tags/v${version}`);
    }

    beforePush?.();
    try {
      git(dir, "push", "--atomic", remote, ...refs);
      return { released: Boolean(version), version, added: numbers, invalid };
    } catch (err) {
      if (version) git(dir, "tag", "-d", `v${version}`);
      git(dir, "fetch", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`);
      // A branch não andou: não é corrida (permissão, proteção de branch, rede), então falha alto.
      if (git(dir, "rev-parse", `refs/remotes/${remote}/${branch}`).trim() === tip) throw err;
      console.log(`push recusado porque a ${branch} andou; tentativa ${attempt} de ${MAX_ATTEMPTS}`);
    }
  }
  throw new Error(`a ${branch} andou em ${MAX_ATTEMPTS} tentativas seguidas; rode o workflow de novo`);
}

/** Erro (string) se o PR não traz o bloco válido ou edita o changelog fora de entrada publicada. */
export function check(dir, base, body) {
  try {
    parseBlock(body);
  } catch (err) {
    return `${err.message}. Formato: "## Changelog", um "- item" por mudança e, para lançar, "Release: patch|minor|major".`;
  }
  // O PR que adota a CI (base ainda sem o script) pode criar ou reescrever o cabeçalho.
  const inBase = (file) => git(dir, "ls-tree", "--name-only", base, "--", file).trim() !== "";
  if (!inBase(SCRIPT) || !inBase(CHANGELOG)) return null;
  if (git(dir, "diff", "--name-only", base, "HEAD", "--", CHANGELOG).trim() === "") return null;
  const file = join(dir, CHANGELOG);
  const after = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (protectedParts(git(dir, "show", `${base}:${CHANGELOG}`)) === protectedParts(after)) return null;
  return `o PR não edita ${CHANGELOG} (a CI o escreve depois do merge, a partir da descrição); só correção de entrada já publicada.`;
}

/** Commits (first-parent) do push que não vieram de PR mergeado nem são da própria CI. */
export async function directPushes(dir, before, after, pullFor) {
  const known = /^0+$/.test(before ?? "") ? false : isCommit(dir, before);
  const range = known ? [`${before}..${after}`] : ["-1", after];
  const commits = git(dir, "log", "--first-parent", "--format=%H%x09%ae%x09%s", ...range).split("\n").filter(Boolean);
  const direct = [];
  for (const line of commits) {
    const [sha, email, subject] = line.split("\t");
    if (email === BOT_EMAIL && CI_SUBJECT_RE.test(subject)) continue;
    if (!(await pullFor(sha, subject))) direct.push(sha);
  }
  return direct;
}

function isCommit(dir, sha) {
  try {
    git(dir, "cat-file", "-e", `${sha}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

/** O PR mergeado na `branch` que trouxe o commit, pela API do GitHub; `null` se não há. */
export function githubPulls({ repository, token, api = "https://api.github.com", branch = "main", fetchFn = fetch }) {
  const get = async (path) => {
    const res = await fetchFn(`${api}/repos/${repository}${path}`, {
      headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token}` },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub ${path}: HTTP ${res.status}`);
    return res.json();
  };
  return async (sha, subject) => {
    let pull = ((await get(`/commits/${sha}/pulls`)) ?? []).find((p) => p.merged_at && p.base.ref === branch);
    // A associação commit→PR pode atrasar logo após o merge: confere pelo número do título.
    const number = /(?:\(#(\d+)\)$|^Merge pull request #(\d+))/.exec(subject ?? "");
    if (!pull && number) {
      const found = await get(`/pulls/${number[1] ?? number[2]}`);
      if (found?.merged && found.base.ref === branch && found.merge_commit_sha === sha) pull = found;
    }
    return pull ? { number: pull.number, body: pull.body ?? "" } : null;
  };
}

async function main([command, base]) {
  const dir = process.cwd();
  const event = () => JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  const pullFor = () =>
    githubPulls({ repository: process.env.GITHUB_REPOSITORY, token: process.env.GITHUB_TOKEN, api: process.env.GITHUB_API_URL });
  if (command === "check" && base) {
    const problem = check(dir, base, event().pull_request?.body);
    if (problem) throw new Error(problem);
    return;
  }
  if (command === "direct-push") {
    const { before, after } = event();
    const direct = await directPushes(dir, before, after, pullFor());
    for (const sha of direct) console.log(`::error title=Push direto na main::${sha} não veio de PR: sem changelog nem release.`);
    if (direct.length > 0) process.exitCode = 1;
    return;
  }
  if (command === "release") {
    if (!process.env.CI) throw new Error("o release só roda na CI (faz reset --hard e push na main)");
    const result = await release(dir, { pullFor: pullFor(), testedSha: process.env.TESTED_SHA, verify: process.env.RELEASE_VERIFY });
    console.log(result.released ? `release ${result.version} publicado` : `sem release; PRs registrados agora: ${result.added.join(", ") || "nenhum"}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `released=${result.released}\n`);
    return;
  }
  throw new Error("uso: node scripts/release.mjs check <base> | release | direct-push");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
