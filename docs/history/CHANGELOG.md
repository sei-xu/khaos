# Changelog — Khaos

Uma entrada por mudança, mais recente primeiro: o que mudou e por quê. A entrada é escrita no PR no topo de `## Não lançado`, sem número nem data; a linha `> **Release: patch|minor|major.**` na seção pede o release, e a CI troca o título pelo número no commit `release:` (`CLAUDE.md`, "Versioning"). O arquivo começa em 2026-12-29: o que foi lançado antes está no histórico do git e em `docs/backlog.md`.

## Não lançado

**Versionamento pela CI.** O PR deixa de bumpar `package.json`: escreve a entrada aqui e, para lançar, a linha de release. No push para `main`, o job `release` (`scripts/release.mjs`) calcula a versão, grava o commit `release: X.Y.Z` e a tag anotada `vX.Y.Z`. A CI do PR falha se `src/` muda sem entrada nova.
