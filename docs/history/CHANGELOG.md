# Changelog — Khaos

Uma entrada por mudança, mais recente primeiro: o que mudou e por quê. **Nenhum PR edita este arquivo** (salvo correção de entrada publicada): a CI copia os itens do bloco `## Changelog` da descrição do PR para `## Não lançado` depois do merge e, havendo `Release:`, troca o título pelo número (`CLAUDE.md`, "Versioning"). O arquivo começa em 2026-12-29: o que foi lançado antes está no histórico do git e em `docs/backlog.md`.

## 3.12.2 — 2026-12-30

- Primeiro release pela CI: liga o deploy do frontend e do Supabase por tag. (#116) <!-- pr:116 -->
- O frontend passa a ser publicado na Vercel só a cada release tageado; merge sem release não muda a produção. (#115) <!-- pr:115 -->
- Deploy automático do Supabase a cada release tageado: `db push` só com migração nova e deploy só das funções afetadas; merge sem release não toca o Supabase. (#112) <!-- pr:112 -->
- Versionamento pela CI: cada PR traz o bloco "## Changelog" na descrição; no merge a CI escreve os itens em docs/history/CHANGELOG.md e, havendo "Release:", grava o commit `release:` e a tag anotada. (#111) <!-- pr:111 -->
- A CI do PR falha sem o bloco, com nível inválido, com major sem explicação ou com o CHANGELOG.md editado; push direto na `main` é acusado (run vermelho). (#111)
- Criado docs/history/CHANGELOG.md; CLAUDE.md, backlog e o README do telegram-bot atualizados. (#111)
