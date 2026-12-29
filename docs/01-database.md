# Khaos — Banco de Dados

## Visão geral

O banco de dados é PostgreSQL hospedado no Supabase (região São Paulo). O
schema completo vive em `schema.sql` na raiz do repo (gerado via
`npm run db:dump`) e as migrações incrementais em `supabase/migrations/`.

O princípio central é a separação entre **dados** e **interface** — o banco é
permanente e independente de qual IA ou ferramenta é usada para acessá-lo.
Não há um backend próprio: o frontend e a IA leem e escrevem diretamente no
Postgres via `@supabase/supabase-js` (ver [Camada de dados](02-data-layer.md)).

Todo IDs primário é `uuid` (`gen_random_uuid()`). RLS está habilitado em toda
tabela, mas com policy `allow all` — é um sistema pessoal de um único dono,
sem modelo multi-tenant.

## Hierarquia principal

```mermaid
flowchart TD
  f["fields (áreas de atuação)"] --> p["projects"]
  p --> s["sections"]
  s --> t["tasks"]
  t --> i["task_items (checklist)"]
```

## Enums

### `status`

Máquina de estado compartilhada por `projects`, `sections` e `tasks`.

| Valor | Significado |
| --- | --- |
| `planning` | Existe, mas ainda não está pronta para começar |
| `todo` | Pronta para ser feita |
| `in_progress` | Em andamento |
| `in_review` | Aguardando avaliação externa |
| `done` | Concluída |
| `paused` | Pausada temporariamente |
| `cancelled` | Cancelada |
| `waiting` | Bloqueada por outra entidade/etapa da sequência ainda não concluída |

`waiting` é novo em relação à versão original do sistema — ver
[Sequences](#tasks_sequence--sections_sequence) abaixo.

### `priority`

`urgent`, `high`, `medium`, `low`.

### `event_types`

| Valor | Significado |
| --- | --- |
| `scheduled` | Bloco de tempo alocado explicitamente para uma tarefa |
| `fixed` | Compromisso rígido e não-movível (reunião, aula, voo) |
| `routine` | Ocorrência gerada automaticamente a partir de um `routine` template |

### `moment_types`

`created`, `due`, `estimate`, `status`, `started`, `stopped`, `scheduled`,
`target`, `note`, `priority`, `definition`, `today`, `notToday`, `backlog`,
`deleted`, `renamed`, `moved`, `item`. Ver [Concepts](06-concepts.md) para o
que cada um significa e quando é disparado.

### `transport_modes`

`walk`, `bike`, `transit`, `drive`, `rideshare`, `remote` — como uma perna
entre dois lugares é (ou seria) percorrida. `remote` significa que o evento
tem lugar mas nenhum deslocamento é calculado para ele (ex.: uma
videochamada com endereço físico de fallback). Ver `places` e
`travel_settings` abaixo.

### `place_kinds`

`home`, `work`, `client`, `other`. Para que serve um lugar — ver `places`
abaixo.

## Tabelas

### `fields`

Áreas de atuação e grandes contextos de vida (ex: Systems, Caligrafia).

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| name | text | Nome da área |
| doc_reference | text | Link para documentação externa |
| order | smallint | Ordem de exibição na UI |

### `projects`

Um projeto com começo, meio e fim, dentro de um `field`.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| field_id | FK → fields | |
| name | text | |
| status | status | default `planning` |
| due | timestamptz | Prazo final absoluto (fixado por contrato/cliente) |
| priority | priority | default `medium` |
| target | tstzrange | Janela planejada, arbitrária, para desenvolver o projeto |
| doc_reference | text | |
| deleted_at | timestamptz | Soft delete |

`target` deve terminar antes de `due` quando ambos existem (constraint
`projects_schedule_valid`).

### `sections`

Uma fase, capítulo ou sub-produto dentro de um projeto.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| project_id | FK → projects | |
| name | text | |
| status | status | default `planning` |
| due, priority, target, deleted_at | — | mesmo formato de `projects` |
| is_infinite | boolean | default `false` — seção sem fim natural (uma lista contínua); tarefas `done`/`cancelled` "desbotam" e somem no client em vez de se acumular; não tem `due` nem `target` (client limpa os dois ao ligar o modo) |

### `tasks`

Uma ação executável pertencente a uma seção.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| section_id | FK → sections | |
| name | text | |
| status | status | default `planning` |
| due, priority, target, deleted_at | — | mesmo formato acima |
| estimate | integer | Minutos estimados |
| backlog_rank | double precision, NULL | Posição na fila global do backlog (menor primeiro); `NULL` = fora da fila. Rank numérico esparso (não linked-list — ver nota em [Data Layer](02-data-layer.md)), mandando a ordem de exibição dentro dos grupos Marked/Target/Due no Today. Trigger `moment_backlog_tasks` registra um moment `backlog` só na transição NULL ↔ não-NULL, nunca num reorder. |
| place_id | FK → places, NULL | Onde a tarefa precisa acontecer, se em algum lugar. Entrada usada por `suggest_tasks_on_the_way` (fase C da locomoção) — uma tarefa sem lugar nunca é candidata. |

### `task_items`

Checklist interno de uma tarefa.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| task_id | FK → tasks | |
| description | text | |
| done | boolean | default `false`, vira `true` automaticamente quando a tarefa vira `done` |
| order | smallint | Ordem de exibição (identity/sequence) |

Trigger `moment_item_tasks` registra um moment `item` (contra o `task_id` da
tarefa pai, já que `task_items` não tem coluna própria em `moments`) na
criação do item e em toda troca do `done` — não em edição de descrição/ordem.

### `tasks_sequence` & `sections_sequence`

Tabelas de adjacência que definem dependência direta entre itens (`X` antes
de `Y`). PK composta `(*_previous, *_next)`.

Ao criar um vínculo, o item "next" entra automaticamente em `waiting`. Quando
o item "previous" é concluído (`done`) ou cancelado/soft-deletado, triggers
(`check_and_unlock_next_tasks` / `check_and_unlock_next_sections`)
reavaliam a cadeia e promovem o próximo item de `waiting` para `todo` assim
que todas as dependências anteriores estiverem resolvidas.

`tasks_sequence` é dependência (o que desbloqueia o quê), não ordem de
exibição — isso é `tasks.backlog_rank` (ver acima e
[Data Layer](02-data-layer.md)). Uma task em `waiting` aparece esmaecida na
view Backlog em vez de ser reordenada automaticamente: rank é preferência,
a sequência é bloqueio.

### `events`

Compromissos e blocos de tempo na agenda.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| event_type | event_types | `scheduled` \| `fixed` \| `routine` |
| duration | tstzrange | Obrigatoriamente limitado (nem aberto no início nem no fim) |
| recurrent | boolean | default `false` |
| task_id, project_id, field_id | FK opcionais | Contexto vinculado |
| routine_id | FK → routines | Se o evento veio de um routine template |
| deleted_at | timestamptz | Soft delete |
| google_event_id | text | Id do evento pareado no Google Calendar; só preenchido em linhas `fixed` |
| google_calendar_id | text | Calendário do Google onde o evento pareado vive |
| google_etag | text | Último etag devolvido pelo Google; compara para detectar edição concorrente |
| google_synced_at | timestamptz | Timestamp do último push/pull bem-sucedido |
| google_location | text, NULL | `location` do evento no Google no último push/pull; distingue um local apagado no Google de um que nunca existiu |
| sync_dirty | boolean | default `false` — marcado pelo trigger `trg_google_sync_dirty` quando a linha precisa ser empurrada ao Google |
| routine_day | date | Dia local que o gerador planejou para a ocorrência (chave de dedup com `routine_id`); só o gerador grava, o Google nunca reescreve; nulo em eventos que não vieram do gerador |
| routine_status | text | `done` \| `partial` \| `skipped`, só em linhas `event_type='routine'` (CHECK); resultado de hábito registrado depois do fato, nunca pelo gerador |
| place_id | FK → places, NULL | Onde o evento acontece, se for um lugar catalogado. Independe de `event_type`, embora só eventos `fixed` ganhem pernas de deslocamento calculadas (fase B da locomoção). |
| location_text | text, NULL | Endereço livre, usado quando um evento do Google carrega um `location` que não casa com nenhum place cadastrado ainda. Sincronizado nos dois sentidos com o campo `location` do Google (linhas `fixed`, e no push também `routine`) — ver abaixo. |
| transport_mode | transport_modes, NULL | Como o usuário planeja ir/voltar deste evento. `NULL` = não definido — o assistente sugere um (`suggest_transport_mode`, fase C) em vez de o app escolher calado. |
| arrive_early_minutes | integer, NULL | Override por evento de `travel_settings.default_arrive_early_minutes` — quanta folga antes do início o usuário quer já ter chegado. |

**Sincronização com o Google Calendar** — `event_type IN ('fixed', 'routine')`
empurram (push); só `fixed` é bidirecional de verdade. `scheduled` nunca sai
do Khaos, e nada vindo do Google pode se materializar como `scheduled` ou
`routine` — um pull sempre escreve `event_type='fixed'`, então uma edição do
lado do Google numa ocorrência de rotina a "promove" a compromisso fixo em
vez de reescrever silenciosamente o template. `trg_google_sync_dirty`
(`BEFORE INSERT OR UPDATE`) marca `sync_dirty` quando a linha é (ou acabou de
deixar de ser) `fixed`/`routine` e uma coluna observável mudou
(`name`/`duration`/`deleted_at`/`event_type`/`place_id`/`location_text`) — as colunas que a própria
sincronização escreve (`google_*`, `sync_dirty`) ficam de fora do que o
trigger observa. Um índice único parcial em
`(google_calendar_id, google_event_id)` (onde `google_event_id` não é nulo)
impede importar o mesmo evento do Google duas vezes; um índice parcial em
`(id)` onde `sync_dirty` é a fila de saída que `google-calendar-sync` lê. Um
segundo índice único parcial em
`(routine_id, routine_day)` (onde `routine_day` e `routine_id` não são nulos e
`deleted_at is null`, para qualquer `event_type`) é a chave de deduplicação do
gerador de ocorrências — uma ocorrência viva por rotina por dia planejado.
`routine_day` (`date`) é o dia local que o **gerador** planejou, gravado só
por `materialize.ts` e nunca pela sincronização com o Google: um pull ou um
412 (Google vence) que reescreva `duration` — no mesmo dia ou arrastando a
ocorrência para outro dia — não muda a chave, então o slot original nem é
recriado pelo cron nem colide com o índice (o movimento altera `duration`, não
`routine_day`). Uma ocorrência promovida a `fixed` por um pull mantém
`routine_id` e `routine_day` e continua ocupando o dia de onde veio; a query
`existing` de `materialize.ts` não filtra `event_type` e também busca por
`routine_day`, para achar a linha mesmo quando o Google a levou para fora da
janela. Linhas que não vieram do gerador têm `routine_day` nulo e ficam fora
do índice. Ver
`supabase/functions/google-calendar-sync/README.md` para o motor completo
(push/pull, resolução de conflito — Google sempre vence — e os casos de
borda de evento de dia inteiro/recorrente), e
`supabase/functions/routine-events/README.md` para o gerador de ocorrências
de rotina.

O campo `location` do Google é incluído no push: endereço do `place_id` (ou,
sem endereço, o **nome** do place) ganha de `location_text` — `place_id` e
`location_text` são mutuamente exclusivos na linha (`events_place_id_location_text_exclusive`),
então a ordem só importa enquanto esse invariante não for garantido em todo
código que escreve a linha. Sem nenhum dos dois, a chave `location` é
**omitida** do corpo, a não ser numa atualização (`PATCH`) de uma linha com
`google_location` preenchido, em que vai como `location: ""` para apagar o local
no Google. Com `google_location` nulo (eventos importados antes de
`place_id`/`location_text` existirem), omitir preserva o local do Google, e o
que vier na resposta é gravado em `place_id`/`location_text`. No pull, tenta casar o `location`
recebido com o
endereço **ou o nome** de um `place` cadastrado (match exato, sem espaços nas
pontas, case-insensitive); se achar, grava `place_id` e zera
`location_text`; senão, grava só `location_text`. O Google **omite** o campo
quando ele está vazio, então `location` ausente é lido junto com
`events.google_location`: se o Google tinha um local e não tem mais, ele foi
apagado lá e `place_id`/`location_text` são zerados; se nunca teve, os valores
locais ficam intocados.

### `places`

Um lugar físico nomeado — casa, escritório de um cliente, um espaço de
trabalho. De primeira classe para que `events` e `tasks` apontem para um
lugar em vez de carregar endereços em texto livre.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| address | text, NULL | |
| lat, lng | double precision, NULL | |
| kind | place_kinds | `home` \| `work` \| `client` \| `other`, default `other`. `work` pode apontar `field_id`/`project_id` para amarrar um espaço de trabalho à hierarquia que ele serve — é o que cobre "locais de trabalho" além de casa/clientes. |
| radius_m | integer | default `150` — raio do geofence usado pelo check-in por geolocalização oportunista (fase D) para decidir "chegou". |
| google_place_id | text, NULL | Id opcional do Google Places, para uma busca mais rica no futuro; não é exigido — `address`/`lat`/`lng` bastam para `travel-estimate`. |
| field_id, project_id | FK opcionais | Hierarquia que este lugar de trabalho serve |
| deleted_at | timestamptz | Soft delete. O trigger `trg_place_soft_delete_cleanup` (`AFTER UPDATE OF deleted_at`) zera `tasks.place_id`/`travel_settings.home_place_id` e rebaixa `events.place_id` para `location_text = address` (só quando o place tinha endereço — um nome não é endereço e não casaria com nada no Google) que apontavam para o lugar apagado — senão o vínculo sobreviveria ao delete sem aparecer em lista nenhuma. Como `place_id`/`location_text` são observados por `trg_google_sync_dirty`, um evento `fixed` que perde o lugar assim é empurrado ao Google no mesmo ciclo. |

### `travel_settings`

Singleton (uma linha só, `id` é `boolean` fixo em `true`, mesmo truque de
`google_calendar_account`, seedada pela migração
`20261203010000_travel_settings_seed.sql`) com os
padrões de locomoção do usuário.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | boolean PK | fixo em `true` |
| home_place_id | FK → places, NULL | Lugar "casa" default, usado na resolução de origem/destino (fase B) |
| default_transport_mode | transport_modes | default `drive` |
| default_arrive_early_minutes | integer | default `10` — usado quando nem o evento nem o lugar sobrescrevem |
| rain_probability_threshold | integer (0–100) | default `50` — acima disso, `suggest_transport_mode` (fase C) enviesa a sugestão para longe de walk/bike |
| geolocation_checkin_opt_in | boolean | default `false` — opt-in explícito do check-in por geolocalização oportunista (fase D); PWA não tem geolocalização em background confiável |

### `google_calendar_account`

Singleton (uma linha só, `id` é `boolean` fixo em `true`) com o refresh/
access token OAuth e o cursor de sincronização da única conta Google
conectada.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | boolean PK | Sempre `true` — garante no máximo uma linha |
| calendar_id | text | default `'primary'` |
| refresh_token, access_token | text | |
| access_token_expires_at | timestamptz | |
| sync_token | text | `syncToken` da API do Google para pulls incrementais; limpo (e full sync refeito) num `410` |
| last_full_sync_at, last_sync_at | timestamptz | |
| last_error | text | |
| connected_at | timestamptz | |

RLS habilitada, **sem nenhuma policy** — nem o anon key do browser consegue
ler esta tabela, só o service role usado pelas Edge Functions
`google-calendar-oauth`/`google-calendar-sync`. A RPC `google_calendar_status()`
(`SECURITY DEFINER`) expõe só `{ connected, calendar_id, last_sync_at,
last_error }` para a UI — nunca os tokens.

### `weather_location`

Singleton (mesmo padrão `id boolean` fixo em `true` de
`google_calendar_account`) com a única localização (latitude/longitude)
usada pelo recurso de clima — digest, `get_weather_forecast` e calendário.
RLS habilitada com policy "allow all" (ao contrário de
`google_calendar_account`: não guarda token, e o browser precisa ler/
escrever para o city picker ao lado do `TimezonePicker`).

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | boolean PK | Sempre `true` |
| latitude, longitude | double precision | |
| label | text | Nome legível mostrado no picker, ex. "São Paulo, BR" |
| updated_at | timestamptz | |

Resolvida em cascata quando vazia — linha desta tabela → env vars
(`VITE_WEATHER_LAT`/`LON` no browser, `WEATHER_LAT`/`LON` na edge function)
→ geocodifica a cidade do timezone configurado (`src/lib/weather/
location.ts`), persistindo o resultado aqui. Ver
[Clima](03-ai.md#clima-digest-get_weather_forecast-e-calendário).

### `google_calendar_sync_log`

Trace append-only do que cada execução de `google-calendar-sync` fez —
única visibilidade sobre um job de fundo.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| ts | timestamptz | |
| direction | text | `pull` \| `push` |
| action | text | `created` \| `updated` \| `deleted` \| `skipped_echo` \| `conflict` \| `error` |
| event_id | uuid | |
| google_event_id | text | |
| detail | text | |

Mesma política de RLS que `google_calendar_account` (sem policy). Linhas com
mais de 30 dias são podadas pela própria função a cada execução.

### `routines`

Templates para tarefas recorrentes/hábitos.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| frequency | text | Texto livre ou cron (`"daily"`, `"every monday"`, `"0 9 * * 1-5"`) |
| preferred_time | text | |
| estimate | integer | Minutos por ocorrência |
| constraints | text | Restrições em texto livre |
| active | boolean | default `true` |
| task_id, field_id | FK opcionais | |

`routines` não tem coluna `due`, `status` nem `priority` — o estado de ciclo
de vida que existe é `active`. Triggers: `moment_created_routines` (criação),
`moment_renamed_routines` (mudança de `name`), `moment_active_routines`, que
registra um moment `status` com valor `active`/`paused` quando `active`
alterna (não há `deleted_at` em `routines`, então não há moment `deleted`
para esta tabela), e `trg_routine_deactivated` (`AFTER UPDATE`): quando
`active` vira `true → false`, soft-deleta (`events.deleted_at`) as
ocorrências dessa rotina ainda não iniciadas (`lower(duration) > now()`) —
passado e ocorrências em andamento são preservados; reativar não as
ressuscita, só volta a gerar a partir de agora. `trg_routine_fields_propagated`
(`AFTER UPDATE`) copia uma mudança de `name`, `field_id` ou `task_id` para as
ocorrências ainda não iniciadas, vivas e `event_type='routine'`, sem recriá-las.

Um template de `routines` não materializa nada por si só — ocorrências
(`events`, `event_type='routine'`) são geradas por `supabase/functions/
routine-events` (cron diário) ou pela tool `materialize_routines` do
assistente, ambos passando pela mesma `materializeRoutines`
(`src/lib/routines/materialize.ts`), que por sua vez chama a lógica pura e
testada em `src/lib/routines/occurrences.ts`. Ver esse módulo e
`docs/backlog.md`, "Rotinas devem ser criadas por cron/assistente..." para o
mapeamento completo de frequência → dias e de `preferred_time` → horário.

### `task_logs`

Registro objetivo de tempo dedicado — substitui a antiga tabela
`time_entries`.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| duration | tstzrange | `[started_at, ended_at)`; aberto (`upper_inf`) enquanto ativo |
| task_id | FK → tasks, opcional | Nulo para trabalho fora da hierarquia (ver `note`/`project_id`) |
| project_id | FK → projects, opcional | Usado quando `task_id` é nulo mas o trabalho pertence a um projeto |
| note | text | Descrição livre quando `task_id` é nulo |
| background | boolean | default `false` — logs `background=true` podem coexistir livremente; só existe **um** log foreground (`background=false`) aberto por vez |

RPCs relacionadas: `stop_active_task()` (encerra o log foreground aberto),
`stop_task_log(p_id)` (encerra um log específico, foreground ou background),
`get_active_task_log()` (retorna todos os logs abertos no momento). A view
`active_task_log` expõe os mesmos logs abertos.

Iniciar um novo log foreground fecha automaticamente o foreground anterior
(trigger `trg_fn_stop_and_start_task_log`); logs background nunca são
afetados por isso.

### `moments`

Linha do tempo narrativa — histórico de mudanças de estado e contexto.

| Coluna | Tipo | Descrição |
| --- | --- | --- |
| id | uuid PK | |
| project_id / section_id / task_id / routine_id | FK, exatamente um preenchido | |
| moment_type | moment_types | default `note` |
| value / previous_value | text | Novo/antigo valor (quando aplicável) |
| moment_note | text | Contexto em linguagem natural |
| authored_by | text | `user` \| `system` \| `assistant` \| `ai_backfill` |
| created_at | timestamptz | |

A maior parte dos moments é gerada automaticamente por triggers em
`projects`/`sections`/`tasks`/`routines`/`task_items`/`events`/`task_logs`
(created, due, estimate, priority, status, scheduled, started, stopped,
target, backlog, deleted, renamed, moved, item) — ver função
`insert_moment()` e os triggers `trg_moment_*` em `schema.sql`. Só `note`,
`target` e `definition` dependem de alguém (usuário ou IA) escrever
diretamente.

Cobertura deliberadamente incompleta, por desenho: `events` nunca gera
moments (ver comentário em `trg_moment_scheduled`/`moment_scheduled_events`
em `schema.sql`) e reordenar dentro da fila do backlog (`backlog_rank` sem
cruzar a fronteira NULL) também não — ver nota em `moment_backlog_tasks`
acima. `deleted` é logado só na transição `deleted_at` NULL → não-NULL (um
soft-delete já feito, ou desfeito, não gera outro); `renamed` e `moved` só
quando `name`/`section_id`(`project_id` para sections) de fato mudam, não em
todo UPDATE.

Toda escrita feita pelo assistente via `insert_row`/`update_rows` tem seus
moments resultantes marcados `authored_by = 'assistant'` **no próprio
INSERT**: o executor de tools usa um client Supabase que manda
`x-khaos-author: assistant` em toda requisição (`src/lib/chat/tools.ts` no
browser, `toolDb` em `supabase/functions/_shared/khaos.ts` no Telegram) e
`insert_moment()` lê esse header de `request.headers` para decidir o valor
da coluna; qualquer outra origem (SQL direto, o client user-facing do app)
cai no default `'user'`. É o que permite ao watcher reativo (abaixo)
distinguir uma mudança do usuário de um eco da própria escrita do
assistente — e, porque o valor já vem correto no INSERT, o payload Realtime
que o watcher vê também já vem correto, sem a janela de corrida que existia
quando isso era um UPDATE posterior. `attachMomentNote`
(`src/lib/chat/toolsCore.ts`) ainda roda depois do write, mas só para
anexar o `reason` do modelo como `moment_note`.

### `assistant_nudges`

Ledger de idempotência para o watcher reativo de mudanças de banco (ver
[Integração com IA](03-ai.md)): `last_moment_id` (uuid, PK) é o id do último
moment de um lote que disparou uma sugestão. Qualquer aba/instância que
consiga inserir essa linha primeiro é quem roda o turno; erro de chave
duplicada significa que outra já assumiu aquele lote exato. `moments` está
na publicação `supabase_realtime` para esse watcher assinar
`postgres_changes` em vez de só pollar.

### `oversight_cursor` & `oversight_notes`

Suporte ao **oversight agent** (Edge Function agendada, ver
[Integração com IA](03-ai.md)). `oversight_cursor` é um singleton com o
timestamp do último `moment` já processado; `oversight_notes` guarda
resumos efêmeros gerados por LLM sobre lotes de moments, lidos pelo chat via
a tool `recall_oversight_notes`.

### `telegram_chats`, `telegram_notifications`, `chat_history`

Suporte ao bot do Telegram (ver [Integração com IA](03-ai.md)):
`telegram_chats` guardava histórico por chat antes da unificação;
`chat_history` (linha única, `id = 'khaos'`) é o histórico de conversa
compartilhado entre o app web e o Telegram; `telegram_notifications` é um
ledger de idempotência para o digest matinal e lembretes.

## Tabelas de tags (polimorfismo)

Tabelas de junção que desacoplam metadados e permitem expansão dinâmica de
marcadores. Cada linha de `*_entities` tem exatamente uma FK de entidade
preenchida (`project_id` xor `section_id` xor `task_id` xor `event_id`).

### `work_tags` & `work_tag_entities`

Natureza técnica/temática do trabalho, extraída pela IA a partir de
descrições estruturadas. `work_tags`: `id`, `name` (normalizado), `synonyms`
(array).

### `moment_tags` & `moment_tag_entities`

Contexto ambiental, situacional e emocional, extraído pela IA a partir da
análise livre do `moment_note`. Mesmo formato de `work_tags`.

## Diagrama de entidades

```mermaid
erDiagram
    FIELDS ||--o{ PROJECTS : contém
    PROJECTS ||--o{ SECTIONS : tem
    SECTIONS ||--o{ TASKS : agrupa
    TASKS ||--o{ TASK_ITEMS : tem
    TASKS ||--o{ TASKS_SEQUENCE : sequencia
    SECTIONS ||--o{ SECTIONS_SEQUENCE : sequencia
    TASKS ||--o{ TASK_LOGS : registra
    TASKS ||--o{ ROUTINES : origina
    FIELDS ||--o{ EVENTS : contexto
    PROJECTS ||--o{ EVENTS : contexto
    TASKS ||--o{ EVENTS : agenda
    ROUTINES ||--o{ EVENTS : gera
    WORK_TAGS ||--o{ WORK_TAG_ENTITIES : classifica
    MOMENT_TAGS ||--o{ MOMENT_TAG_ENTITIES : classifica
```
