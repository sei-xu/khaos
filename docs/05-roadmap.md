# Khaos — Roadmap

## Concluído

- [x] Banco de dados PostgreSQL no Supabase, com RLS e triggers de moments/sequência
- [x] Frontend web (React + Vite) direto no Supabase, sem backend próprio — a antiga API FastAPI foi descontinuada
- [x] Agente de chat com Claude, tool use nativo via ferramentas genéricas (query/insert/update/delete/rpc)
- [x] Registro automático de moments via triggers do banco (created, due, estimate, priority, status, scheduled, started, stopped, target)
- [x] Sequences — tasks e sections dependentes, com desbloqueio automático (planning/waiting → todo)
- [x] Time tracking com `task_logs` (substituiu `time_entries`), incluindo logs em segundo plano (`background`) concorrentes com o log foreground
- [x] Routines — templates recorrentes que geram `events` do tipo `routine`. **Correção (2026-10-25):** este item estava listado aqui como concluído desde bem antes de a geração existir de fato — `routines` tinha CRUD completo, mas nada no repositório materializava ocorrências (a única escrita de `event_type: 'routine'` era um mock de página de dev). A geração em si (cron diário `routine-events`, tool do assistente `materialize_routines`, lógica pura em `src/lib/routines/occurrences.ts`) só foi implementada agora — ver `docs/backlog.md`, "Rotinas devem ser criadas por cron/assistente..."
- [x] Work tags e moment tags — taxonomia extraída pela IA
- [x] Bot do Telegram com a mesma persona/tools do app (webhook reativo + digest matinal + lembretes agendados)
- [x] Histórico de chat compartilhado (`chat_history`) entre o app web e o Telegram
- [x] Oversight agent — análise em segundo plano de lotes de moments, lido pelo chat via `recall_oversight_notes`
- [x] PWA / gate de senha simples para acesso mobile
- [x] Dashboard com pills agrupadas (scheduled/marked/targeted/due), drag-and-drop e auto-refresh
- [x] Backlog — fila global e persistida (`tasks.backlog_rank`) da ordem em que as tarefas pendentes serão feitas, mandando a ordem de exibição dentro do Today; pré-requisito de "Planejamento assistido" abaixo
- [x] Integração bidirecional com o Google Calendar para `events.event_type = 'fixed'`, mais push (somente ida) para ocorrências `routine` geradas (desde 2026-10-25) — `scheduled` nunca sai do Khaos, e nada vindo do Google se materializa como `scheduled`/`routine` (uma edição do lado do Google numa ocorrência de rotina a promove a `fixed`, ver `docs/backlog.md`)
- [x] Reação a mudanças de banco feitas fora do chat (checklist/status marcado direto na UI) — cobertura total do feed de moments (routines, soft-delete, rename, reparenting, `task_items`), watcher Realtime com fallback de poll, e um turno silencioso que propõe a próxima ação via `suggest_next_task` (ver `docs/03-ai.md#reagindo-a-mudanças-de-banco-fora-do-chat`); é a metade **reativa** — perceber o que acabou de acontecer — e não substitui "Planejamento assistido" abaixo, que é a metade proativa de sugerir a ordem do dia
- [x] Clima (Open-Meteo, sem API key) no digest matinal, numa tool `get_weather_forecast` e no calendário (ícone por dia, ribbon de temperatura/chuva no dia vigente, chip por evento externo) — localização resolvida em cascata (`weather_location` → env vars → geocodificar o timezone), evento "externo" marcado por `events.place_id`/`events.location_text` não-nulo (ver `docs/03-ai.md#clima-digest-get_weather_forecast-e-calendário`)

> Nota: "Notificação automática de deploy (Vercel + GitHub Actions →
> Telegram)" foi removida em 2026-10-07 por decisão do usuário (histórico
> preservado aqui, não apagado em silêncio) — ver `docs/backlog.md`.

## Em aberto / próximos passos plausíveis

Sem um roadmap versionado explícito no repo — a lista abaixo é inferida do
histórico de commits recente e deve ser tratada como um ponto de partida
para discussão, não um compromisso:

- Aprendizado histórico — ~~sugestão de estimativa de uma tarefa nova a
  partir de `task_logs` de tarefas comparáveis (mesma seção → mesmo projeto →
  `work_tag` em comum → palavras do nome), via a tool `suggest_task_estimate`
  (2026-10-13)~~; falta tempo médio por `work_tag` isolado (sem precisar de
  uma tarefa candidata) e o que o usuário mais adia (via moments `due`)
- Planejamento assistido — a IA sugerir ordem do dia respeitando
  `tasks_sequence`, `due`, `estimate` e eventos já marcados (agora que existe
  `tasks.backlog_rank` como lugar onde essa ordem mora, a IA pode também
  escrever a sugestão diretamente nele em vez de só descrevê-la em texto)
- Comparação planejado × realizado (target/schedule vs. `task_logs`)
- Visualização de sequences como grafo de dependências
- Inbox de ideias soltas, promovidas a projeto/tarefa pela IA
- App mobile nativo (hoje só PWA)
- Locomoção — local em eventos/tarefas, deslocamento calculado no calendário
  e check-in (ver `docs/backlog.md`). ~~Fase A: tabela `places`, singleton
  `travel_settings`, local (`place_id`/`location_text`/`transport_mode`/
  `arrive_early_minutes`) em `events`, `place_id` em `tasks`, e o campo
  `location` do Google Calendar sincronizado nos dois sentidos para eventos
  `fixed` (2026-11-26)~~ — faltam fase B (pernas de deslocamento calculadas,
  faixas no calendário), fase C (risco de chuva, intervalo impossível,
  `suggest_transport_mode`/`suggest_tasks_on_the_way`) e fase D (check-in,
  lembrete de "hora de sair"). Depende do app mobile nativo acima só para o
  check-in passivo em segundo plano — o resto funciona em PWA.

## Notas históricas

O roadmap original (versão FastAPI + Gemini/DeepSeek) previa hospedar um
backend próprio em Railway/Fly.io e um "Sistema de Decisões" — ambos
descontinuados junto com a decisão de ir Supabase-direto. Referências a
"planos" (`plan` events) e o `event_type` `event`/`plan` da versão antiga
foram substituídas pelo enum atual `scheduled`/`fixed`/`routine`.
