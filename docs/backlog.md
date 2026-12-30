# Backlog — Round 2 · Theurgy

This file is the **canonical, live backlog** for the Khaos app. It follows the
Ḫprj methodology (`hprj/docs/methodology.md`, phases 6–7): the backlog is a
versioned file in the repo, and every change that opens, updates or resolves
an item edits it **in the same PR as the code** — never as a separate step
afterwards. Nothing lives only in chat, and nothing lives in a published
Artifact any more (the old "Round 2 — Theurgy backlog" and "Round 1 —
Foundations backlog" Artifacts are frozen; this file and
[`backlog-round-1.md`](./backlog-round-1.md) replaced them on 2026-09-30).

Round 1 (Cosmogony — the token layer: Pantheon / Chorus / Wellspring) is
closed and archived in [`backlog-round-1.md`](./backlog-round-1.md). This
round is the gods' working of those tokens into real components — the
Theurgy chambers (Forge / Sigils / Threshold / Emblem) and the consolidation
work that grows out of them. Roadmap phases live in
[`05-roadmap.md`](./05-roadmap.md).

## Conventions

- Items are identified by their **title** (no codes, no severity markers —
  dropped on 2026-09-30). The user refers to an item by name, or by a
  distinctive part of it.
- **Start date** when opened; **end date** once resolved. History is kept —
  resolved items move to the Resolved table, never deleted.
- An item is resolved when the user says **"approved"** for it.
- A new item starts with **`NEW`** from the user, **or proactively** whenever
  real work stays pending past the turn it came up (a decision, a review, a
  file to upload).
- A finished slice of a still-open item is written as ~~strikethrough~~
  inside the item; the item stays Open until it is approved as a whole.
- A treated item moves to the **bottom** of its table and its section order
  (most recently touched last).
- Write real detail in each item's status — enough to tell what happened
  without re-reading the chat — in short paragraphs, not one dense block.
  Anything substantive said in chat (a decision, a recommendation, next
  steps) is recorded in the item the same turn.

## Open

| title                                                                                                                                                                          | started    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| [Task items — couldn't add from frontend](#task-items--couldnt-add-from-frontend)                                                                                              | 2026-08-29 |
| [Cosmogony compliance sweep (post-merge)](#cosmogony-compliance-sweep-post-merge)                                                                                              | 2026-07-23 |
| [Components — column chips](#components--column-chips)                                                                                                                         | 2026-07-23 |
| [The Emblem (new chamber + reopened icon-animation issue)](#the-emblem-new-chamber--reopened-icon-animation-issue)                                                             | 2026-07-23 |
| [Components — entity chips](#components--entity-chips)                                                                                                                         | 2026-07-23 |
| [Assistente morre com `isError: Extra inputs are not permitted`](#assistente-morre-com-iserror-extra-inputs-are-not-permitted)                                                 | 2026-10-02 |
| [Remover envio de versão de deploy por Telegram](#remover-envio-de-versão-de-deploy-por-telegram)                                                                              | 2026-10-07 |
| [Target editor — pickers, largura, clamp, 23:59 fantasma, seções infinitas](#target-editor--pickers-largura-clamp-2359-fantasma-seções-infinitas)                              | 2026-10-07 |
| [Quick add — dialog atualizado e tarefa aberta após criar](#quick-add--dialog-atualizado-e-tarefa-aberta-após-criar)                                                           | 2026-10-07 |
| [Backlog ordenado de tarefas (ordem do Today)](#backlog-ordenado-de-tarefas-ordem-do-today)                                                                                    | 2026-10-08 |
| [Today: reordenar pills sem posição na fila (Marked)](#today-reordenar-pills-sem-posição-na-fila-marked)                                                                       | 2026-10-14 |
| [Campo de due: digitar o ano reinterpreta a cada dígito](#campo-de-due-digitar-o-ano-reinterpreta-a-cada-dígito)                                                               | 2026-10-14 |
| [Nine unmerged branches — triage before cleanup](#nine-unmerged-branches--triage-before-cleanup)                                                                               | 2026-09-30 |
| [Daily review — stale in-review prioritization](#daily-review--stale-in-review-prioritization)                                                                                 | 2026-08-06 |
| [`npm run lint` fails on main](#npm-run-lint-fails-on-main)                                                                                                                    | 2026-09-30 |
| [Assistente sugere projeto, seção e estimativa ao criar tarefa](#assistente-sugere-projeto-seção-e-estimativa-ao-criar-tarefa)                                                 | 2026-10-13 |
| [Assistente detecta mudanças no banco e sugere próxima ação](#assistente-detecta-mudanças-no-banco-e-sugere-próxima-ação)                                                      | 2026-10-24 |
| [Chat do assistente derruba o app ao abrir no mobile](#chat-do-assistente-derruba-o-app-ao-abrir-no-mobile)                                                                    | 2026-10-28 |
| [Versionamento do khaos: bump no PR, não por workflow](#versionamento-do-khaos-bump-no-pr-não-por-workflow)                                                                    | 2026-10-29 |
| [Integração bidirecional com o Google Calendar (somente eventos fixed)](#integração-bidirecional-com-o-google-calendar-somente-eventos-fixed)                                  | 2026-10-12 |
| [Rotinas devem ser criadas por cron/assistente e devem entrar no resumo diário matinal](#rotinas-devem-ser-criadas-por-cronassistente-e-devem-entrar-no-resumo-diário-matinal) | 2026-10-24 |
| [Editar nome da seção: input salva a cada toque e embaralha a digitação](#editar-nome-da-seção-input-salva-a-cada-toque-e-embaralha-a-digitação) | 2026-11-17 |
| [Unificar o cluster de badges, não só o nome](#unificar-o-cluster-de-badges-não-só-o-nome) | 2026-12-04 |
| [Task module — título truncado e unificação do componente](#task-module--título-truncado-e-unificação-do-componente) | 2026-11-26 |
| [Página de projeto — badges de status/prioridade e redirect ao concluir](#página-de-projeto--badges-de-statusprioridade-e-redirect-ao-concluir) | 2026-12-01 |
| [Google Calendar: editar no Khaos apagava o local do evento](#google-calendar-editar-no-khaos-apagava-o-local-do-evento) | 2026-12-21 |
| [Modal de task — navegação anterior/próxima e header em duas linhas](#modal-de-task--navegação-anteriorpróxima-e-header-em-duas-linhas) | 2026-12-17 |
| [Melhorias no chat](#melhorias-no-chat) | 2026-11-09 |
| [Tarefas somem do app por causa do teto de 1000 linhas do PostgREST](#tarefas-somem-do-app-por-causa-do-teto-de-1000-linhas-do-postgrest) | 2026-12-21 |
| [Parar de carregar a tabela inteira de tarefas no cliente](#parar-de-carregar-a-tabela-inteira-de-tarefas-no-cliente) | 2026-12-26 |
| [Clima: temperatura, chuva e roupa no digest e no calendário](#clima-temperatura-chuva-e-roupa-no-digest-e-no-calendário)                                                      | 2026-11-18 |
| [Melhorias no chat — pendências da revisão do PR #100](#melhorias-no-chat--pendências-da-revisão-do-pr-100) | 2026-12-26 |
| [Locomoção: local em eventos e tarefas, deslocamento no calendário e check-in](#locomoção-local-em-eventos-e-tarefas-deslocamento-no-calendário-e-check-in) | 2026-11-18 |
| [Autocomplete de endereço em places e no local de eventos](#autocomplete-de-endereço-em-places-e-no-local-de-eventos) | 2026-12-26 |
| [No changelog — rebuild it from the git history](#no-changelog--rebuild-it-from-the-git-history)                                                                               | 2026-09-30 |
| [Versionamento pela CI: o PR só pede o release](#versionamento-pela-ci-o-pr-só-pede-o-release)              | 2026-12-29 |
| [Deploy automático de migrações e Edge Functions](#deploy-automático-de-migrações-e-edge-functions) | 2026-12-29 |
| [Vercel Analytics — ligar no painel e conferir as visitas](#vercel-analytics--ligar-no-painel-e-conferir-as-visitas) | 2026-12-29 |
| [Campo volta ao texto antigo ao salvar em conexão lenta](#campo-volta-ao-texto-antigo-ao-salvar-em-conexão-lenta) | 2026-12-30 |

---

## Task items — couldn't add from frontend

started 2026-08-29

User reported: "Não consigo incluir task itens pelo frontend" — adding a
checklist item to a task silently did nothing, no visible error.

Root cause found: `public.task_items.order` is a smallint backed by a
single table-wide `IDENTITY` sequence (`task_items_order_seq`) plus a
table-wide `UNIQUE` constraint (`task_items_order_key`) — enforcing
uniqueness of `order` across _all_ tasks combined, not per task. This
already broke once before (migration `20260812000000`): the sequence
fell behind `max(order)`, so every insert collided with a `409 duplicate
key` error. That fix only did a one-time resync, so it was structurally
guaranteed to recur.

On the frontend, `useTaskItemMutations` (`src/hooks/useHierarchy.ts`)
wires `onError` to a bare `console.error` — no toast, no alert — which is
why the failure was invisible to the user.

~~Fix pushed: migration `20260829000000_fix_task_items_order_scope.sql`
drops the global unique constraint and replaces it with a per-task
`(task_id, order)` constraint, then resyncs the sequence. Opened as draft
PR [#66](https://github.com/sei-xu/khaos/pull/66) on branch
`claude/task-items-frontend-inclusion-kqu4tm`.~~ (done)

**Still open:**

- The frontend's silent-error pattern (no toast/alert anywhere in the
  app) is a separate, broader issue — not fixed here, flagged for a
  future pass.
- Applying the migration to the live Supabase instance (this PR only adds
  the migration file).
- Confirming from the real frontend that adding items works again.

---

## Cosmogony compliance sweep (post-merge)

started 2026-07-23

Part of "make sure all Cosmogony standards are applied" (Cosmogony =
the app's deity-named design-token system: nyx/eros/pontus/gaia/
tartarus/hypnos, renamed from an earlier ink/copper/teal/sage/rust/
violet naming).

~~Mechanical rename sweep (ink→nyx, copper→eros, teal→pontus, sage→gaia,
rust→tartarus, violet→hypnos) on files main's merge brought in
pre-rename. Pushed as `9c091a7`.~~ (done)

~~Also applied as an ongoing practice, not a one-off: every commit this
round was grepped for rename residue before pushing, and several later
compliance passes caught real drift — Wellspring was missing `rounded-2xl` from
its radius table, and the Emblem page had two swatches that had drifted
from the real values after later changes. Both fixed, pushed as
`69b5005` / `1fb9d24`.~~ (done)

~~**Branch finally merged into main, 2026-09-11.** This whole round
(`claude/modest-faraday-h0dynj`, 49 commits) had been sitting unmerged on
a stale local branch since early August — found while auditing local
branches for lost work. Merged into `main` as `3f4c385`. Three real
conflicts, all resolved by hand: `public/favicon.svg` (add/add — kept
main's later, higher-quality vector polygon over this branch's
placeholder text-glyph version), `ui.tsx`'s `TargetBadge` (kept main's
`past`-prop version; the branch's "single-day arrow" bug was already
fixed independently on main's side), and `TaskRow.tsx` (main had already
moved to consume `ScheduledBadge`'s new `scheduledAt` prop — introduced
by this very branch's entity/column chip work — without the matching hook-call
update; merged both sides' changes so the declaration matches the
usage). One post-merge typecheck failure fixed: `SigilsPage.tsx`'s
sample `SectionRecord` object was missing `is_infinite`, added to the
schema after this branch was forked. Typecheck and build both verified
clean after resolution.~~ (done)

**Note: the merge only lands the code in main's history.** It does not
resolve the still-open decisions tracked separately in [Components — entity chips](#components--entity-chips)
(chip height normalization, the mobile name-truncation stress test) or
[The Emblem (new chamber + reopened icon-animation issue)](#the-emblem-new-chamber--reopened-icon-animation-issue) (Emblem chamber awaiting final sign-off, the reopened
icon-animation item) — those stay open on their own.

---

## Components — column chips

started 2026-07-23

Split off from the original component-consolidation scoping — the **columns** track, as
opposed to [Components — entity chips](#components--entity-chips)'s entities. Columns are the badges pulled from a
task/project/section's own column values (status, priority, due, target,
tags, etc.), as distinct from entity identity chips (project, task,
event...).

### Done this round

- ~~Audited and documented on the Sigils dev page, as its Part II ("The
  Dominions") — every column/field badge shown together (status,
  priority, fields, due, target, estimate/progress, tags, change
  badges), including the new `ScheduledBadge` from the sequencing
  redesign. Closing note flags Sequence (previous/next task) and
  Moments/notes as still unmarked. Pushed as `9c091a7`.~~
- ~~**Colors decided:** toggle switch Pontus → Gaia, then later corrected
  to match the checkbox exactly (Eros on, no color off) after the user
  stayed unsure about Gaia (a switch is a user-controlled state, not a
  status value, so it stays out of the status palette; the checkbox's
  existing `accent-eros-500` on-check-only coloring is the precedent).
  Icon-only add (`IconAddButton`): `bg-hypnos-400` → neutral Nyx,
  matching every other add control's default. Pushed as `ab22eb5` /
  `974dc8d`.~~
- ~~`IconButton` vs. `IconAddButton` visual-language gap unified — both now
  ghost/transparent with hover fill (smaller h-4/w-4 footprint kept for
  dense rows). Add/remove buttons made uniformly muted with zero color
  exceptions, inline checklist add text shrunk a step (`text-body` →
  `text-caption`), icon-only add given a border, section/swatch labels
  renamed to a consistent "add/remove, <variant>" pattern. Pushed as
  `7bc22a7` / `974dc8d`.~~
- ~~Chat composer textarea's radius (`rounded-2xl`, an outlier) matched to
  every other input's `rounded`; Wellspring's radius table updated.
  Pushed as `7bc22a7`.~~
- ~~Status pill radius unified to `rounded-full`; the two `StatusPicker`
  rows connected edge-to-edge with an inline border instead of an
  overflowing ring; `PriorityPicker`'s urgent bounce only plays when
  urgent is selected; `Tag` given the dashed-border language
  `TagSuggestion` already used. Pushed as `e33a295`.~~
- ~~`Tag` split into its own "Tags" section (was miscategorized with
  `ChangeBadge` swatches). `StatusBadge` spacing tightened. Pushed as
  `0267181`.~~
- ~~All Part II column sections made single unbroken rows (new `nowrap`
  prop on the shared `Section`, horizontal scroll instead of wrap).
  `DueBadge`'s overdue pulse now animates only the date text, not the
  flag icon. Pushed as `d7c21ce`.~~
- ~~New `DueEditor` component (`src/components/common/DueEditor.tsx`),
  extracted from `TaskDetailModal`'s inline Due pill, plus four live
  `TargetEditor` demos covering all real states and a "past target,
  suggested" swatch. Pushed as `d7c21ce`.~~

### Still open

- No shared `Chip` primitive built yet (see [Components — entity chips](#components--entity-chips) for the full
  explanation and API proposal — this is shared work between the two
  tracks).
- Today's badges (`StatusBadge`, `PriorityBadge`, `FieldBadge`,
  `DueBadge`, `TargetBadge`, `ChangeBadge`) still each hand-roll their
  own styling; whether columns share the entity-chips item's proposed primitive shape is
  unconfirmed.

---

## The Emblem (new chamber + reopened icon-animation issue)

started 2026-07-23

### New chamber — The Emblem

User scoped this item as app icon, app logo, and `KhaoticText`, and asked
where it belongs in the design-system "Vortex." Considered folding it
into Pantheon (color-adjacent) vs. a new chamber; built as a new chamber
since it's a genuinely different concern (brand identity, not tokens or
data).

Built as chamber **VII, "The Emblem"** (`/dev/vortex/emblem`), sourced
from the real components: `KhaosIcon` (default/spinning/corner-placard/
hero/favicon variants), `KhaosLogo`/`KhaosTitle` (the wordmark), and
`KhaoticText` (serif/display/multi-family+shimmer). Kept last in the
Theurgy ordering (Forge → Sigils → Threshold → Emblem) since the earlier
chambers build in functional complexity and don't depend on brand chrome
existing first — the user agreed ("agreed. proceed." covered the ordering
question, not a sign-off on the chamber's content). Wired into the nav,
chamber index, and routes. Pushed as `9c091a7`.

**Done this round:**

- Fixed the icon spinning off-center (was rotating around the glyph's
  own asymmetric font-metrics box, not a true-square container).
- Fixed the password-gate hero not spinning at all (referenced a CSS
  class that never existed).
- Added a real 3s `--animate-spin-slow` token (was relying on nothing /
  Tailwind's fast 1s default).
- Wordmark now always randomizes across all font families, not just on
  the home hero.
- Replaced the "✷" text glyph with lucide's real `Asterisk` SVG icon —
  a font glyph's own metrics box is never guaranteed symmetric around
  its visual shape. Spin and pulse kept on separate elements so they
  don't collide on the Vortex hero icon. Pushed as `4cae01c`.
- Chat panel renamed to match the real Telegram bot, `@KhaosFacitBot`
  (user declined invented names like "Khaos"/"Pythia"/"Hermes").
- `public/favicon.svg` added — it (and the whole `public/` directory)
  didn't exist, a real pre-existing 404. Pushed as `5d5f0f6`.
- Password wordmark bumped to `text-4xl` (off the Chorus scale, same
  precedent as the Vortex hero's own title size).
- User approved the spin speed and the chamber's placement (VII, last in
  Theurgy) specifically. Sidebar spin condition confirmed as
  `isAssistantProcessing || isFetching > 0 || isMutating > 0` (any
  app-wide activity, not chat-only) — **user's call: keep as-is.**

**Still open:** whole-chamber content awaiting a final sign-off.

### Reopened — icon animation

Approved and moved to Resolved once, then reopened: the icon was still
visibly orbiting, not just rotating slightly off-center as first
assumed. Verified with real timelapse screenshots rather than trusting
the earlier fix.

Root cause: the wrapping `<span>` had no explicit size, so its box was
set by the font-size class's own line-height (taller than the icon) — a
non-square box, and rotating a non-square box drifts its content in a
circle. First patch forced the span to exactly 1em × 1em (verified by a
second timelapse); then rebuilt with a dedicated pixel-sized container
(`style={{ width, height }}`) instead of depending on font metrics at
all (verified by a third).

User eventually gave up chasing the exact rotation bug on the Vortex nav
icon specifically: "i give up on this icon on the vortex nav... just
remove the spinning and make it ping" → then corrected to "sorry, i
meant pulse, not ping." Changed to Tailwind's `animate-pulse` (`4dccf92`,
`af797da`).

Icon still read visually misaligned against the "khaos vortex" title
text (the glyph's own ink sits slightly high in its box even when
geometrically centered) — nudged 1px down via `relative top-px`
(`4980690`).

**Still open:** waiting on user reconfirmation before moving back to
Resolved — approved once already, reopened once already.

---

## Components — entity chips

started 2026-07-23

Split off from the original component-consolidation scoping — the user called for two
separate tracks: entities vs. columns. This one is **entities** (chips
that carry identity — project, task, event, etc. — as opposed to
[Components — column chips](#components--column-chips)'s column-value badges).

### Audit and dictionary

Documented on the Sigils dev page as Part I ("The Entities") — every
entity type listed against whether it has a chip/badge today, plus a
written chip-vs-badge distinction (identity + navigable/removable vs. a
plain field value) and a "what each entity is, and why it looks this
way" dictionary, ordered project › section › task with Field first. A
"compact vs. expanded chips" framing covers the row forms (the task row
is really an expanded task chip, not a gap needing a new atomic one).
Pushed as `9c091a7`, `0f276f8`, `c9d46e6`.

Entity outcomes confirmed with the user:

- **Event** already had a chat card (`InlineEventPreview` +
  `EntityChip`); all three `event_type` variants demoed live (solid
  Pontus border fixed, dotted Hypnos scheduled, dotted Pontus routine).
  Calendar blocks use the same `EVENT_TYPE_META` as the chat card; the
  one real difference (`border-l-2` calendar vs. `border-l-4` chat) stays
  — the calendar's blocks are dense enough for a thinner accent. Not a
  gap; an event only needs reading alongside its calendar.
- **Task item** doesn't need a badge/chip/row — confirmed as fact.
- **Task log** has no chip; its one real per-entry mark (the calendar's
  logged-time rail) is demoed.
- **Routine**: the real list row (`RoutineCard`) was extracted from
  `RoutinesPage` to `src/components/routines/RoutineCard.tsx` so Sigils
  demos the actual component. `FREQUENCY_OPTIONS`/`TIME_OPTIONS` moved to
  `constants.ts`. Pushed as `5dc3816`.

### Fields

- ~~All 11 real fields render (was a 6-field slice; `Textos` was missing),
  recolored as one hue circle anchored on Staging Academy's fixed brand
  blue, WCAG-AA-checked against nyx-900. Pushed as `0f276f8`.~~
- ~~Field emoji set approved (🧑 Pessoal, 🎓 Pesquisa, 📄 Textos,
  🖌️ Caligrafia, ✨ Artes, 📦 Design, ✂️ Costura, 🏫 Staging Academy,
  🎧 Som, 🖼️ Imagem, 💻 Programação), stored as `FIELD_EMOJI` in
  `fieldsConfig.ts`; the Sigils site/Telegram comparison covers all 11.
  Pushed as `3cf8772`.~~
- ~~Field chip weight/size settled after two corrections: `font-bold` and
  one Chorus step smaller (`text-label`), applied to `FieldBadge`'s "md"
  variant itself — a real global change. Redundant standalone 11-field
  grid removed. Pushed as `3cf8772` / `c0b5788`.~~
- ~~Field colors desaturated (S 100%/L 61% → S 55%/L 58%) — fields were
  the one fully-saturated system next to the deity accents (S 50–60%).
  Re-checked AA: Pessoal and Som lightened further. **Staging Academy
  left unchanged** (fixed brand anchor) — the one field still under AA
  (4.13:1). Pushed as `3fef2b4`.~~
- Telegram text convention proposed (emoji + caps, e.g. "🎨 DESIGN"), not
  wired into the telegram functions; `field` isn't wired into
  `ChatEntityType` yet — real follow-ups, not done.

### Rows and chips built

- ~~**`ProjectRow`** (`src/components/projects/ProjectRow.tsx`) — the
  row-form sibling to `ProjectCard`'s grid tile: status + name +
  priority/target/due + section/task count. Chip = icon + name
  (`ProjectChip`, final); row = one-line, TaskRow-shaped. Pushed as
  `c0b5788`.~~
- ~~**`SectionRow`** (`src/components/projects/SectionRow.tsx`) — same
  shape, name swapped for the project›section breadcrumb, no counts.
  `SectionChip` revised to lead with the project (carries field color)
  then the section's plain name. Pushed as `5cdea51` / `85f5a9c`.~~
- ~~375px name-truncation bug fixed: `ProjectRow`/`SectionRow` rebuilt with
  the same `md:flex-row`/`flex-col` breakpoint `TaskRow` uses (verified at
  a real 390px viewport — `md:` is a viewport query, so the embedded
  stress-test div was misleading). Mobile stress-test swatches moved into
  each entity's own row section. Pushed as `1d7dd0c` / `69ae4fd`.~~
- ~~Row height matched exactly to `TaskRow` (38px): the 2px mismatch was
  `TaskRow`'s full `border border-transparent` vs. Project/SectionRow's
  `border-l-2` only — added `border-y border-transparent`. Right border
  added (neutral `border-nyx-700`, field-color left spine still winning
  on its edge), reversing an earlier "skip it" call at the user's direct
  request.~~
- ~~Project name bold wherever it renders as a reference (`ProjectChip`,
  `ProjectRow`, `SectionRow` breadcrumb) — color unchanged. Project name
  _input_ in `ProjectDetailPage.tsx` given `font-normal` (it had inherited
  the display font's heavy default). Pushed as `ee76dfb` / `0012676` /
  `af1a976`.~~
- ~~Spacing normalized to the spacing ladder: `pl-2.5` → `px-2` in
  Project/SectionRow; all internal gaps unified to `gap-1.5`. Pushed as
  `4ae606e` / `2fe4b11`.~~
- ~~`InlineEventPreview` progress bar demoed on the scheduled variant; the
  card's text "event" label swapped for the `CalendarClock` icon
  `ScheduledBadge` already uses. Pushed as `130a3fa`.~~
- ~~**Tags redesigned off the pill language** ("too many pills already"):
  `Tag` is `rounded-sm`, solid border, `font-mono`, `#` prefix;
  `TagSuggestion` keeps a dotted border as the one deliberate difference.
  Second tag type built: **`MomentTagChip`** (Hypnos, `~` prefix) for
  `moment_tags` (a curated vocabulary with synonyms — previously had a
  data model and no UI), distinct from freeform `work_tags`. Tags section
  relocated from Part II to Part I under the Tag entry. Pushed as
  `904d200`.~~
- ~~`StatusPicker` polish (padding/gap, connected rows, corner-only
  rounding down to `rounded-*-sm`), split into its own section. Real
  clipping bug fixed generically on the shared `Section` (`px-1 py-1` on
  the nowrap row) — the selected item's ring was cut off. `StatusBadge`
  icon-label gap `gap-px`. `PriorityBadge` confirmed consistently sized
  at all 8 call sites. Pushed as `5d5b6a7` / `a38ea77` / `b9263e1`.~~
- ~~Due/Target inputs: native calendar/clock icons hidden (plain CSS on a
  `.due-input` class — the Tailwind arbitrary variant silently produced
  no CSS); date/time both `text-body`, icon 15px, `h-8.5`, widths
  `w-[11ch]`/`w-13`; overdue color tied to `isOverdue`; `TargetEditor`
  laid out like `DueEditor`; "+end" restyled as the standard bordered add
  pill; a pre-existing `react-hooks/set-state-in-effect` lint failure in
  `TargetEditor` fixed. Pushed as `4c959c8` / `9e06bad` / `c9949d0` /
  `dcd8ce7` / `424415b` / `94d39d3`.~~
- ~~**Real bugs fixed:** `TargetBadge` rendered "→" even for a single-day
  target with no end; Due/Target badges never showed time-of-day even
  when the value carried one (added `hasExplicitTime` + `formatTimeOnly`).~~
- ~~Sigils Part II restructured into per-column groups — **Due**,
  **Target**, **Estimate** — each reading badge-then-input. Pushed as
  `0345950`.~~

### Still open — decisions waiting on the user

1. **Chip height normalization.** Every chip/badge's rendered height was
   audited — they range from 11px (`FieldBadge` xs) to 26px (`FieldBadge`
   md), no two matching (`ScheduledBadge` 12 / `ProjectChip` 16 /
   `DueBadge` 16 / `StatusBadge` sm 18 / `TargetBadge` 19 / `Tag` 20 /
   `PriorityBadge` sm 24 / `FieldBadge` sm 24). Proposed normalizing
   one-line row chips to ~20px, but this ripples into TaskRow,
   ProjectCard, TaskDetailModal everywhere — paused for a go-ahead
   rather than done blind.

2. **Shared `Chip` primitive.** Today `StatusBadge`/`PriorityBadge`/
   `FieldBadge`/`DueBadge`/`TargetBadge`/`ScheduledBadge`/`Tag`/
   `ProjectChip`/`ChangeBadge` are each a fully separate component with
   no shared box underneath — exactly why their heights don't match, so
   building the primitive and fixing heights are the same piece of work.
   A concrete API was proposed (three shapes — `plain`/`pill`/`circle` —
   plus `tone`/`size`/`icon`/`onRemove`/`pulse`; one fixed height per
   `size` across shapes; open call: `tone` must accept both the deity
   palette and Field's 11 arbitrary hex values). User pushed back
   usefully: entities and columns have real structural variety not yet
   proven to fit one shape, so building it now risks the API bending
   around whatever gets designed next. **Agreed: wait** — sketch the 2–3
   hardest remaining cases against this API on paper first (without
   touching `ui.tsx`), confirm it survives, only then build.

3. **`TaskRow`'s missing field badge.** `Project`/`SectionRow` both lead
   with a field badge; `TaskRow` doesn't (the project a task belongs to
   renders as a second line, `ProjectChip`, below the row). Whether this
   is worth fixing to bring TaskRow in step is unresolved.

4. **Chat/Telegram render contexts** for entities other than Field are
   still ahead — a proposal table was in progress in chat, not yet
   finalized or built.

---

## Assistente morre com `isError: Extra inputs are not permitted`

started 2026-10-02

O usuário reportou o erro vindo da API da Anthropic:
`messages.3.isError: Extra inputs are not permitted` (`invalid_request_error`,
request_id `req_011CfZHLGmuot7WEFCgcnrgd`). A conversa do assistente para de
funcionar e **não volta sozinha**: o erro é sticky.

**Causa-raiz.** `ChatMessage` é `Anthropic.MessageParam & { isError?: boolean }`
(`src/lib/chat/agent.ts:40`). O comentário logo acima diz que `isError` é
"UI-only", mas nada o remove na saída: quando uma chamada falha, `runTurn`
empurra `{ role: 'assistant', content: '…', isError: true }` dentro do próprio
`currentMessages` (`agent.ts:94-101`), e esse mesmo array é devolvido como
`updatedHistory`, vai para o estado do React **e** é persistido por
`saveHistory` (`src/hooks/useChatAgent.ts:66-67`). No turno seguinte esse
histórico é passado cru para `client.messages.create({ messages })` — a API
rejeita campos desconhecidos no objeto de mensagem, e o índice 3 do erro é
exatamente a mensagem envenenada. `useChatAgent.ts:71-78` tem o mesmo defeito
no catch externo (só no estado, mas o estado alimenta o próximo `runTurn`).

**Raio de alcance.** O histórico é uma linha única compartilhada
(`chat_history`, id `khaos`) e `supabase/functions/_shared/khaos.ts` tipa
`ChatMessage` como `Anthropic.MessageParam` puro, sem sanitizar na leitura —
então a linha envenenada pelo web quebra também o `telegram-bot` e o
`telegram-notify` (digest da manhã), com o mesmo 400. Enquanto a linha não for
limpa, nenhuma superfície responde.

**Plano (Fases 2-3, 2026-10-02).** Criar `src/lib/chat/historyCore.ts` no
padrão `*Core.ts` já usado no repo (sem imports de runtime, consumível pelo
Deno via `import_map.json`) com um `toWireMessages()` que devolve apenas
`{ role, content }`; aplicá-lo na borda da API em `agent.ts`, na gravação e na
leitura de `src/lib/chat/history.ts`, e na leitura/envio de
`_shared/khaos.ts`. Sanear na leitura é o que cura a linha já envenenada hoje.
Verificação: `npm run typecheck` + `npm run build` + repro manual (forçar a
falha e mandar uma segunda mensagem) — sem suíte de testes, e `npm run lint`
segue quebrado no main (item próprio).

~~Detalhe completo em `.hprj/handoff.json` do branch
`hprj/investigation_planning/cc410cdb-05b3-4d18-96b7-fd62c5ebe780`. Nada de
código foi escrito ainda.~~

**Implementado (2026-10-02).** `src/lib/chat/historyCore.ts` novo, sem
imports de runtime (só `import type Anthropic`), no padrão `*Core.ts` —
exporta `toWireMessages()` (allowlist `{ role, content }`, não blocklist de
`isError`: fecha a porta para o próximo campo de UI também, não só o de
hoje) e `sanitizeStoredHistory()` (mesmo mapeamento + descarte de entradas
sem `role`/`content`, para o caso de um valor de banco malformado).
Aplicado nos três pontos em que o histórico cruza uma fronteira:
`agent.ts` (`client.messages.create`), `history.ts` (`saveHistory` e
`loadHistory`) e `_shared/khaos.ts` (chamada à API e `loadHistory`, para o
Telegram se defender de uma linha que o web ainda não tenha saneado). O
tipo `ChatMessage` e o `isError` da UI (`ChatPanel.tsx`, bolha vermelha)
ficaram intactos — só o que atravessa a borda é saneado.

Decisão explícita: as mensagens de erro continuam indo para o modelo (só o
campo `isError` é removido), não são descartadas do histórico enviado —
descartar mudaria o comportamento conversacional (o modelo deixaria de
"ver" que uma chamada anterior falhou), o que é escolha de produto, fora do
escopo deste bug.

Verificação: `npm run typecheck` limpo, `npm run build` passa (aviso de
chunk >500kB é pré-existente), `npm run lint` continua em 16 problemas (11
erros, 5 avisos) — mesma contagem do main, nenhuma regressão. Sem suíte de
testes no repo (confirmado), então a lógica de `historyCore.ts` foi
verificada com um script `tsx` ad-hoc fora do repo, não comitado: confirma
que `toWireMessages`/`sanitizeStoredHistory` removem `isError`, rejeitam
valor não-array e descartam entradas sem `role`/`content`.

**Pendência explícita — não verificado nesta sessão.** T7 do plano (deploy
das Edge Functions e teste real do Telegram/`telegram-notify`) não rodou
aqui: exigiria dar deploy em `supabase/functions/_shared/khaos.ts` contra o
projeto real. O código do lado Edge foi só revisado por leitura +
typecheck, não exercitado em produção. Da mesma forma, a cura da linha
`chat_history` já envenenada em produção (T5) não foi confirmada ao vivo —
o saneamento na leitura foi comprovado isoladamente (script acima), mas não
contra a linha real do banco. Recomendo testar os dois depois do merge,
antes de considerar o item fechado.

---

---

## Remover envio de versão de deploy por Telegram

started 2026-10-07

Pedido do usuário: parar de mandar "Deployed vX.Y.Z" no Telegram a cada
release. A feature existia em três camadas, todas removidas na mesma PR:

- **CI** (`.github/workflows/bump-version.yml`) — o step final "Notify
  Telegram" (POST `{job:"deploy",version,url}` em `telegram-notify`) saiu
  junto com o step anterior "Wait for Vercel deployment", que só existia
  para alimentar esse aviso (até 10 min de polling por merge, mais os
  secrets `VERCEL_TOKEN`/`VERCEL_PROJECT_ID`/`VERCEL_TEAM_ID`). Sobrou só
  bump de versão + commit `chore: release vX.Y.Z` + tag; a Vercel continua
  deployando via integração própria do GitHub, sem o workflow observar o
  resultado.
- **Edge Function** (`supabase/functions/telegram-notify/index.ts`) —
  `runDeploy()` e o ramo `job === 'deploy'` saíram; o body passou a ser só
  `{ job?: string }`. `digest` e `reminders` não mudaram.
- **Documentação** — `supabase/functions/telegram-bot/README.md` (tabela de
  funções, seção "Release notifications" inteira removida — ficou só
  "Release versioning" com a nota do commit de bump —, bullet "Cron
  secret"), `docs/03-ai.md`, `docs/04-setup.md` (bullet "Notificação de
  release" removido) e `docs/05-roadmap.md` (item de roadmap retirado de
  Concluído, nota de remoção adicionada no lugar).

**Sem migração de banco.** `telegram_notifications.kind` é `text` livre,
sem `CHECK` — as linhas `kind='deploy'` já gravadas ficam como histórico
inócuo.

**Conflito com o roadmap, declarado em vez de silenciado:**
`docs/05-roadmap.md:16` registrava "Notificação automática de deploy
(Vercel + GitHub Actions → Telegram)" como concluído; a remoção contradiz
esse item registrado, então o roadmap foi atualizado (retirado de
Concluído, nota explicando a remoção) em vez de editado em silêncio.

**Pendências manuais, fora do repo — a fazer pelo usuário:**

1. `supabase functions deploy telegram-notify` para o ramo `deploy` sair
   do ar de fato.
2. Apagar os secrets de repo do GitHub Actions `VERCEL_TOKEN`,
   `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` e `SUPABASE_FUNCTIONS_URL`
   (Settings → Secrets) — `KHAOS_CRON_SECRET` continua necessário para o
   cron, só não é mais usado pelo GitHub Actions.

---

## Target editor — pickers, largura, clamp, 23:59 fantasma, seções infinitas

started 2026-10-07

Pedido do usuário, seis pontos no mesmo item (`src/components/common/TargetEditor.tsx`):

1. **Pickers.** Só o ícone Target abria o date picker nativo; a seta `→` e
   os `·` (middot de hora) eram `<span>` sem handler. Agora cada um é um
   `<button>` com `openPicker()` próprio (`showPicker()`, fallback
   `.click()`): seta abre o date picker de fim, cada `·` abre o time picker
   do seu lado. `endDateRef`/`startTimeRef`/`endTimeRef` acrescentados ao
   `startDateRef` que já existia.
2. **Largura.** O pill usava `max-[350px]:` (viewport), nunca disparava nos
   hosts onde o container é mais estreito que a viewport (`ProjectDetailPage`
   tinha `max-w-sm`, `SectionColumn` fica dentro da coluna da seção) — com
   data+hora dos dois lados o conteúdo cortava. Trocado por `@container` no
   wrapper + variantes `@max-[350px]:` (Tailwind v4 nativo), que reagem à
   largura real do container; `max-w-sm` removido de `ProjectDetailPage`.
3. **Clamp início/fim.** Nada impedia escolher um início depois do fim —
   gravava um tstzrange invertido (Postgres rejeitava o `UPDATE`).
   `commitRange` agora empurra o fim junto: primeiro para o dia do novo
   início mantendo a hora do fim, e se ainda ficar atrás (hora do fim antes
   da hora do início no mesmo dia) espelha a hora do início.
4. **Remover fim não removia.** Causa raiz comum com o item 5 — ver abaixo;
   junto com isso, `handleRemoveEnd` passou a resetar `showEndTime` também,
   para que um `+ end` seguinte não reabra já com uma hora marcada.
5. **23:59 fantasma.** `effectiveEnd()` grava um target de um dia só como
   `[início 00:00, início 23:59]` para as queries de overlap não
   considerarem o target ainda ativo no dia seguinte — mas o editor derivava
   `showEndInput` direto do range gravado, então esse fim sintético sempre
   reaparecia como segunda data (`· 23:59`), e `handleRemoveEnd` virava
   no-op porque regravava o mesmo range. `showEndInput` agora usa
   `isAllDayRange()` (`src/lib/range.ts`) — a mesma checagem que o
   `TargetBadge` já usava — então o fim sintético deixa de aparecer e
   `handleRemoveEnd` volta a ter efeito visível.
6. **Seções infinitas sem due/target.** Uma seção `is_infinite` é uma lista
   contínua sem janela planejada nem prazo — `SectionColumn.tsx` deixou de
   renderizar o botão/badge de target e o `TargetEditor`, `SectionRow.tsx`
   deixou de renderizar `TargetBadge`/`DueBadge`. Ligar o modo infinito pelo
   menu agora limpa `target`/`due` no mesmo patch (`is_infinite: true,
target: null, due: null`), para não deixar valor órfão invisível;
   desligar não restaura nada. `docs/01-database.md` (nota da coluna
   `is_infinite`) atualizado para registrar isso.

Verificação: `npm run typecheck` e `npm run lint` limpos (mesmos 16
problemas pré-existentes em arquivos não tocados, confirmados com/sem o
diff via stash — nada novo). Check manual no browser: `/dev/vortex/sigils`
para os quatro estados do editor (pickers confirmados via
`HTMLInputElement.prototype.showPicker` instrumentado — cada botão abre o
input certo; clamp testado nos dois ramos, inclusive o de espelhar a hora;
remover fim confirmado colapsando de volta pro "+ end" sem sobrar `23:59`;
estado "range + time" sem corte de layout); projeto real (`Geral` →
seção `Consertos`, já `is_infinite`) confirmando que o controle de target
não aparece mais na seção expandida.

### Segunda passada — extras do PR #78 portados (2026-10-12)

O PR #78 resolvia os mesmos seis pontos por um caminho paralelo ao que
entrou no `main` primeiro (`1290a1b`), e conflitava em tudo. Decisão do
usuário: manter a implementação do `main` e portar só o que o #78 tinha a
mais, em vez de fazer merge das duas.

Portado para `TargetEditor.tsx`/`range.ts`:

- **Fim sem hora vira 23:59** — `effectiveEnd` normaliza também um fim
  explícito sem hora para `endOfLocalDay`, fechando o range vazio/invertido
  quando início e fim caem no mesmo dia.
- **`início < fim`** em `validate()`, comparado sobre o fim efetivo.
- **Fim acompanha o início preservando a duração**, no lugar do clamp do
  `main`; compara pelo fim efetivo, então um fim sem hora no próprio dia do
  início (válido) não é deslocado.
- **Limite do due** — um due sem hora fica em 23:59:00 e um fim sem hora em
  23:59:59.999; agora compara contra o fim do dia do due, o que o #78 deixava
  rejeitando um target que terminava no próprio dia do due (achado
  bloqueante da revisão).
- **Toggle de hora do fim** — `hasExplicitEndTime` (novo, `range.ts`) evita
  abrir o toggle com o 23:59 sentinela, e `TargetBadge` passa a usá-lo
  (tolera registros legados gravados à meia-noite).
- **Sigils** — duas demos (um dia só, vários dias sem hora), montadas com
  `Date` local em vez de literais `+00`, que mostrariam "· hora" fora do UTC.

**Deixado de fora de propósito:** o estado `lastEmitted`/`emit` (a revisão
mostrou que nunca casava e o reset que ele deveria suprimir não existe no
`main`), a container query `@max-lg` (512px; o `main` mantém 350px, sem a
colisão do botão de limpar apontada na revisão), o demo "narrow host" e o
`max-w-2xl` do `ProjectDetailPage`. Verificação: typecheck e lint limpos
(zero avisos); sem checagem manual no browser neste sandbox.

---

## Quick add — dialog atualizado e tarefa aberta após criar

started 2026-10-07

O dialog "New task" aberto pelo quick-add do header (`QuickAddBar.tsx`)
estava defasado do vocabulário de componentes do round Theurgy — Priority
era um `Select` cru em vez do `PriorityPicker`, e Due era um
`TextInput type="datetime-local"` em vez do `DueEditor` (extraído do
TaskDetailModal justamente para reuso, mas até aqui só consumido pela
câmara de dev Sigils). Trazido ao padrão atual: Priority agora usa
`PriorityPicker`, Due usa `DueEditor`, e um campo Status (`StatusPicker`,
default `planning`) foi adicionado para bater com o conjunto de campos do
TaskDetailModal.

Três bugs reais corrigidos no mesmo dialog: (1) o texto digitado era
limpo mesmo quando o insert falhava — `setRaw('')` agora só roda dentro do
`onSuccess` da mutation; (2) uma falha de insert não mostrava nada — agora
há uma mensagem inline (`create.isError`) e o draft permanece aberto com o
texto preservado; (3) o default de projeto/seção nunca pegava quando o
parser não reconhecia um `#projeto` no texto (o filtro comparava contra
`project_id === null`, que nunca casava) — agora só pré-seleciona seção
quando o parser de fato achou um projeto.

Decisão de semântica de hora: o parser (`quickAdd.ts`) aplicava 09:00 como
default para uma data sem hora explícita, enquanto `DueEditor` e o Due do
TaskDetailModal tratam "sem hora" como 23:59 (fim do dia). `applyTimeOfDay`
foi ajustado para gravar 23:59 também, eliminando a divergência — agora o
quick-add e o resto do app concordam sobre o que "devido amanhã", sem hora,
significa.

Segunda metade do item: depois de criar, a tarefa agora abre — o
`TaskDetailModal` é montado como filho do próprio `QuickAddBar` (estado
local `created`, não a URL `?taskId=`), então funciona em qualquer página,
inclusive as que não montam esse modal (`/calendar`, `/tags`, `/routines`)
e sobrevive a troca de rota. A alternativa de navegar para
`/tasks?taskId=<id>` (padrão do `CommandPalette`) foi considerada e
descartada: tiraria o usuário da página em que estava, e `/dashboard` e
`/projects/:id` resolvem `?taskId` só na lista filtrada da própria página —
um id fora daquele escopo não abriria nada.

Fora de escopo, por decisão explícita: Estimate/Target/Tags/Items não
entraram no dialog de criação (Target em particular tem uma CHECK de banco
amarrando `target < due`, o que o torna ruim para criação). Uma
pré-seleção de projeto baseada na rota atual (`/projects/:id`) foi cogitada
e descartada por ora — fica como ideia registrada, não implementada.

Verificação: `npm run typecheck` limpo; `npx eslint` nos dois arquivos
tocados limpo (`npm run lint` no repo inteiro continua falhando pelos 11
erros pré-existentes do item "`npm run lint` fails on main", não
relacionados); `npm run build` passa. Checagem manual no browser (sem
suite de testes, conforme CLAUDE.md): parser com "tomorrow at 3pm !high"
produz nome limpo, prioridade High, Due com toggle de hora ligado em
15:00, Status em PLAN; botão "Create task" fica desabilitado sem seção
escolhida; `/dev/vortex/sigils` renderiza sem regressão. **Limitação
declarada:** o ambiente de verificação não tem credenciais reais do
Supabase, então o fluxo completo de criar → ver a tarefa nova → abrir o
modal não pôde ser exercitado fim a fim contra dados reais — só a lógica
do dialog e seus estados.

Achado incidental, fora de escopo: o parser não reconhece "tomorrow 3pm"
sem a palavra "at" antes da hora (ex.: o texto do próprio placeholder do
input, "Finish report tomorrow 3pm #ProjectX !high", na real cai no ramo
"today/tomorrow" sem capturar a hora, porque a regex exige `at` antes do
horário) — a hora fica no nome da tarefa em vez de virar Due. Não
corrigido aqui; registrado para decisão futura.

Revisão automatizada do PR #81 (2026-10-08): nenhum achado bloqueante no
diff — typecheck, eslint nos dois arquivos tocados e build limpos. Três
ajustes aplicados direto no branch: `applyTimeOfDay` teve os dois ramos
idênticos de 23:59 colapsados em um (`timeStr?.match(...)`); o
`onOpenTask={(task) => setCreated(task)}` do TaskDetailModal passou a ser
`onOpenTask={setCreated}`; e `create.reset()` passou a rodar ao abrir um
novo draft, porque a mensagem de erro inline (`create.isError`) só zera no
próximo `mutate()` e por isso reaparecia num dialog recém-aberto depois de
uma falha anterior.

Achado pré-existente levantado na revisão, fora do diff: o heurístico que
decide se o toggle de hora do Due começa ligado compara **substring da ISO
string** contra `'23:59:00'` (`DueEditor.tsx:40` e
`TaskDetailModal.tsx:554`). Como a ISO está em UTC, num fuso UTC-3 um due
sem hora (23:59 local) vira `...T02:59:00Z` e o toggle abre ligado
mostrando 23:59 — exatamente o oposto da convenção. O `ui.tsx` já tem a
versão correta, em hora local (`hasExplicitDueTime`, linha 625), só não
exportada. Plano: mover `hasExplicitDueTime` para `dateUtils` (ou
exportá-la de `ui.tsx`) e usá-la nos dois lugares. Não aplicado aqui: muda
comportamento visível de tarefas já existentes e mexe em arquivo fora do
escopo deste PR.

Segunda passada de revisão automatizada do PR #81 (2026-10-08): nenhum
achado bloqueante novo. Dois ajustes aplicados direto no branch. (1) A
busca da "primeira seção do projeto" estava duplicada em duas formas
diferentes no mesmo arquivo — `sections.filter(...)[0]` em `handleSubmit`
e `sections.find(...)` no `onChange` do select de Project; virou um único
helper `firstSectionId(projectId)`, que também absorve a guarda de
`projectId` nulo (um `find` contra `project_id === null` nunca casa, então
o `? :` externo ficou redundante). (2) `confirmCreate` ganhou um
`if (create.isPending) return;`: o botão "Create task" já é desabilitado
durante o insert, mas o atalho Cmd/Ctrl+Enter do `Modal` chama
`confirmCreate` direto, sem passar pelo botão — repetir o atalho com o
insert em voo criava a tarefa duas vezes.

Também notado, não alterado: o diff de `docs/backlog.md` traz ~150 linhas
de reformatação whitespace-only (tabelas com colunas alinhadas, `*all*` →
`_all_`, linha em branco antes de listas) misturadas ao conteúdo novo do
item. `npm run format` cobre só `src/**`, então essa formatação não veio
do script do projeto e sim de um prettier-on-save do editor. Duas saídas,
ambas defensáveis: (a) reverter a parte whitespace-only deste PR, deixando
o diff do doc só com o conteúdo novo — mantém o histórico do backlog
legível, mas o churn volta no próximo editor que salve o arquivo; (b)
aceitar e estender o glob de `format` para incluir `docs/**/*.md`, tornando
a formatação intencional e estável — custa um commit único de churn grande
agora, em troca de nunca mais acontecer por acidente. Fica como decisão do
usuário.

Terceira passada de revisão automatizada do PR #81 (2026-10-12): nenhum
achado bloqueante. Um ajuste aplicado direto no branch — o
`TaskDetailModal` montado pelo `QuickAddBar` ganhou `key={openTask.id}`. O
modal guarda estado local por tarefa que nenhum efeito reseta (o toggle de
hora do Due, inicializado via `useState` preguiçoso a partir de
`task.due`; os drafts debounced de nome/descrição, cujo `dirtyRef` impede
o efeito de ressincronizar; o `seqPicker`). Como `onOpenTask={setCreated}`
permite navegar de tarefa em tarefa pelos chips de sequência sem
desmontar, o estado da tarefa anterior era carregado para a seguinte — o
caso visível é o toggle de hora, e no pior caso um nome digitado e ainda
não commitado aparece no campo da outra tarefa. `ProjectDetailPage` já
passa a mesma `key` no seu próprio `TaskDetailModal`; `TasksPage` e
`DashboardPage` não (mesmo bug pré-existente, fora do escopo deste PR).

Notado, não alterado: os seis `<label>` do dialog usam
`text-nyx-400 … font-medium`, sem caixa alta, enquanto a convenção de
field label do app — a única usada de verdade, documentada na Forge — é
`text-nyx-500 … font-semibold tracking-wide uppercase` (`TaskDetailModal`
nos campos Due/Target/Tags/Moments, `ForgePage.tsx:144`). Os labels são
anteriores a este PR e só foram reordenados pelo prettier-tailwind, mas o
objetivo declarado do item é justamente trazer este dialog ao vocabulário
atual, então a divergência fica mais visível agora. Plano, se quiser:
trocar a classe nos seis labels (ou extrair um `FieldLabel` em `ui.tsx`,
já que a string se repete seis vezes aqui e cinco no `TaskDetailModal`).
Não aplicado por ser mudança visível de aparência, não refatoração neutra.

---

## Backlog ordenado de tarefas (ordem do Today)

started 2026-10-08

Pedido do usuário (requisito, não bug): criar uma maneira de organizar as
tarefas pendentes numa fila, com uma ordem explícita em que serão feitas, e
essa ordem refletida no Today.

**Investigação.** O app não tinha nenhuma noção de "ordem de execução"
persistida. `tasks_sequence` foi deliberadamente removida como ordenação
manual de tasks (vira dependência: desbloqueia/bloqueia, não exibição —
comentários em `sequence.ts`/`hierarchy.ts`/`useHierarchy.ts`/
`02-data-layer.md` documentam isso). `tasks.priority` é um enum de 4
baldes, grosso demais para expressar ordem. `src/lib/taskOrder.ts` tem
ordenações derivadas no client (cronológica e por status/urgência), nenhuma
persistida. Conclusão: reintroduzir ordem manual precisa de um mecanismo
novo — um rank numérico, não a linked-list que foi removida de propósito.
Confirmado que não contradiz `05-roadmap.md`: "Planejamento assistido" (IA
sugerir ordem do dia) ainda não foi construído e passa a ter, com este
item, um lugar para escrever essa ordem.

**Plano aprovado (v1).** `tasks.backlog_rank` (`double precision`, `NULL` =
fora da fila), rank esparso (não linked-list) com inserção por ponto médio e
rebalanceamento quando o gap colapsa. Fila global (não por projeto/seção).
O Today mantém os quatro grupos atuais (Scheduled/Marked/Target/Due);
`backlog_rank` entra como chave de ordenação primária dentro de cada grupo,
com fallback para o critério de data atual. Moment `backlog` novo, gravado
só na transição NULL ↔ não-NULL (nunca em um reorder). Dependência
(`tasks_sequence`) continua mandando no bloqueio — uma task `waiting`
aparece esmaecida como "blocked" na fila, sem reordenação automática.

**Implementado.**

- **Banco** — duas migrations (`ALTER TYPE` em transação própria, por regra
  do Supabase): `20261008000000_backlog_moment_type.sql` (enum
  `moment_types` ganha `backlog`) e `20261008010000_task_backlog_rank.sql`
  (`tasks.backlog_rank`, índice parcial `tasks_backlog_rank_idx`, trigger
  `moment_backlog_tasks`/`trg_moment_backlog`). `database.types.ts` e
  `constants.ts` atualizados a mão (sem script de geração neste repo); de
  passagem, corrigida uma defasagem pré-existente em `MOMENT_TYPES`
  (faltavam `definition`/`today`/`notToday`).
- **Aritmética pura** — `src/lib/backlogRank.ts` (`RANK_STEP`,
  `orderByRank`, `rankBetween`, `rankForIndex`, `needsRebalance`,
  `rebalanceRanks`), sem React/Supabase, no mesmo estilo de `reorder.ts`/
  `taskOrder.ts`.
- **Camada de dados** — `src/lib/api/backlog.ts` (`add`/`move`/
  `removeFromBacklog`/`rebalance`/`listOrdered`), updates comuns na tabela
  `tasks`. Comentários desatualizados em `hierarchy.ts`/`useHierarchy.ts`
  corrigidos para apontar para este novo caminho em vez de só dizer "foi
  removido".
- **Hook** — `src/hooks/useBacklog.ts`: `useBacklogTasks()` derivado do
  cache de `useTasks()`; `useBacklogMutations()` com `add`/
  `removeFromBacklog`/`move` (grava um rank já calculado, sem rebalancear —
  para quem só vê uma vizinhança parcial) e `reorder` (índice-baseado, com
  rebalanceamento — vê a fila inteira).
- **UI — view Backlog** — quarta aba em `TasksPage.tsx` + novo
  `src/components/tasks/BacklogList.tsx`: lista ordenável por
  `@dnd-kit/sortable`, número de posição, badges reaproveitados de
  `common/ui.tsx`, remover da fila, e um painel de tarefas abertas sem rank
  para adicionar.
- **UI — toggle global** — `BacklogToggle` novo em `common/ui.tsx` (mesmo
  formato do `TodayToggle`), ao lado da estrela de "hoje" em `TaskRow.tsx` e
  `TaskDetailModal.tsx`.
- **UI — Today** — `DashboardPage.tsx`: `backlog_rank` como chave primária
  de ordenação dentro de Marked/Target/Due (fallback no critério de data de
  cada grupo, dividers preservados); badge de posição (`RankBadge`) nas
  pills com rank; grupo Marked ganhou reordenação por arraste
  (`SortableTaskPill` + `SortableContext`), restrita ao subconjunto de
  marcas de hoje que já estão na fila (as sem rank e as marcas antigas
  esmaecidas não são arrastáveis — adicionar à fila primeiro pelo toggle).
  Scheduled não entrou: suas pills renderizam por hora do evento, não por
  lista, então um rank não mudaria nada visível ali.
- **Assistente** — parágrafo novo em `src/lib/chat/prompts.ts` explicando
  `backlog_rank`, como lê-lo/escrevê-lo via `query_rows`/`update_rows`, e
  que reordenar é escrever um rank entre dois vizinhos. Tool dedicada
  `list_backlog` fica como follow-up, fora do v1.
- **Docs** — `01-database.md`, `02-data-layer.md` (corrige a nota antiga
  sobre ordenação manual removida), `06-concepts.md` (seção "Backlog"),
  `05-roadmap.md` (registrado como concluído/pré-requisito).

**Pendência explícita — não verificado nesta sessão.** A sessão de
implementação correu num ambiente sem acesso a rede/Supabase linkado:
`npm run db:push` e `npm run db:dump` (que regenera `schema.sql` e
`supabase/functions/_shared/schema.sql.ts` via `gen:edge-schema`, para o
`search_schema` do assistente/bot ver a coluna) **não foram executados**.
As migrations foram escritas e revisadas por leitura, seguindo o estilo das
já existentes, mas não aplicadas contra o banco real. Depois do merge e do
push: aplicar as migrations, rodar o dump, e então rodar a checagem manual
completa do plano (setar/mover/limpar `backlog_rank` em algumas tasks e
conferir a ordem e os moments gravados; checagem no navegador — arrastar
para reordenar na view Backlog e dentro de Marked no Today, recarregar e
confirmar persistência; perguntar ao assistente "o que está no meu
backlog?"). `npm run typecheck`, `npm run lint` (`--max-warnings 0`) e
`npm run build` foram verificados limpos nesta sessão.

**Revisão do PR #82 (2026-10-12).** O PR já estava mergeado (e seu branch
`worktree-backlog-ordering` apagado) quando a revisão rodou, então nada pôde
ser empurrado para ele; os achados foram registrados como comentários de
revisão ancorados no commit `f7233f4` e as limpezas neutras foram para um
branch de follow-up (`worktree-review-pr82-cleanups`).

Dois achados bloqueantes, ambos aguardando decisão do usuário sobre o
caminho (as alternativas e o trade-off estão nos comentários do PR):

- **Filtro de status da fila mora em dois lugares.** `useBacklogTasks()` não
  filtra status; `BacklogList` filtra por `OPEN_STATUSES`. Como nada limpa
  `backlog_rank` quando a task é concluída, (1) o `RankBadge` do Today
  numera incluindo tasks fechadas, divergindo da coluna de posição da
  view Backlog, e (2) o `rebalanceRanks` disparado por um arraste reatribui
  ranks só ao subconjunto aberto, embaralhando a ordem relativa das
  fechadas que ainda têm rank. Caminhos: filtrar dentro do hook
  (recomendado, resolve os dois sintomas em uma linha) ou zerar o rank
  quando a task sai de `OPEN_STATUSES` (invariante mais limpa, escrita
  extra no caminho de concluir).
- **Rank duplicado ao reordenar dentro do Marked no Today.** O ponto médio é
  calculado entre vizinhos do grupo Marked, não da fila global, e pode
  cair exatamente sobre o rank de uma task enfileirada porém não marcada
  (ex.: fila `1024/2048/3072/4096`, com `2048` não marcada, gera `2048`
  de novo). Ranks iguais deixam a ordem indefinida e as posições instáveis
  entre recargas. Caminhos: calcular o rank contra a fila global
  (`backlogTasks`, recomendado) ou manter a vizinhança marcada e só
  desempatar quando houver colisão.

Três notas não bloqueantes, também nos comentários: a consulta de rank
máximo em `backlogApi.add` não filtra `deleted_at` (não usa o índice
parcial, e dois `add` concorrentes colidem); `backlogApi.rebalance` faz N
updates paralelos sem transação, podendo deixar a fila meio rebalanceada; e
`npm run format` não rodou sobre o código novo (o lint não pega formatação).

Limpezas neutras aplicadas no branch de follow-up (typecheck + lint
limpos): comentário duplicado do `TaskPill` removido, `TaskPillBodyProps`
reduzido ao que o corpo realmente renderiza (herdava `onOpen`/`faded` em
vão), `rankPosition` dobrado em `TaskPillProps` em vez de interseção
inline em três lugares, `className` compartilhado entre `TaskPill` e
`SortableTaskPill` extraído em `pillClassName()`, cast
`as { data: Task[] }` removido de `useBacklogTasks` e constraint de
`rebalanceRanks` simplificada.

**Achados corrigidos (2026-10-13).** Os três bloqueantes e os não
bloqueantes foram resolvidos num PR empilhado sobre o das limpezas
(branch `worktree-fix-pr82-review-findings`), seguindo as recomendações
dos comentários:

- ~~Filtro de status em dois lugares~~ — `useBacklogTasks()` agora filtra
  `deleted_at` **e** `OPEN_STATUSES` e é memoizado (`useMemo` sobre o cache
  de tasks); `BacklogList` deixou de filtrar. A fila tem uma só definição:
  numeração do Today, coluna da view Backlog e `rebalanceRanks` enxergam a
  mesma lista. Consequência assumida: task concluída fica com
  `backlog_rank` órfão no banco (invisível) e reaparece no rank antigo se
  reaberta; limpar o rank no fechamento segue como follow-up opcional.
- ~~Rank duplicado no Marked~~ — o reorder do Today usa `reorder()` sobre a
  fila global (`arrayMove` em `backlogTasks`), então o rank sai sempre entre
  dois vizinhos reais e o rebalanceamento é o mesmo da view Backlog. A
  mutation `move` (que só via vizinhança parcial) foi removida do hook.
- ~~Colisão do DnD (`marked-zone` vs. pills)~~ — o alvo do reorder é
  resolvido pela lista `collisions` do evento quando `over` é
  `marked-zone`; soltar uma pill de fora sobre uma pill marcada ranqueada
  volta a marcar para hoje. **Não verificado no navegador** (2 e 5 pills
  marcadas), como o resto da pendência de verificação manual acima.
- ~~Não bloqueantes~~ — `backlogApi.add` filtra `deleted_at` (casa com o
  índice parcial); `rebalance` usa `Promise.allSettled` e falha apontando
  quais ids não foram gravados (RPC atômico fica de fora: exigiria migration
  que não dá para aplicar daqui; a corrida de dois `add` concorrentes
  também segue aberta); entrada morta `backlog: 'Backlog'` de
  `MOMENT_TYPE_LABELS` removida e helper inlinado; na view Backlog a
  `TasksPage` esconde a barra de filtros e passa a lista inteira; `<hr>` do
  grupo Marked só aparece se houver marcação atual; `prettier` aplicado
  nos arquivos tocados, em commit separado.

Verificação: `npm run typecheck` e `npm run lint` limpos. A verificação
manual (SQL + navegador + assistente) e `db:push`/`db:dump` continuam
pendentes.

**Busca em "Not queued" (2026-10-13).** Com ~300 tasks abertas fora da
fila, achar uma para enfileirar na view Backlog exigia rolar a lista. A
seção "Not queued" ganhou uma caixa de busca (nome da task ou nome do
projeto/campo), com o contador mostrando "n of total" enquanto há busca. A
busca só estreita os candidatos; a fila de cima continua global e sem
filtro, pelo mesmo motivo registrado na revisão do #82 (reordenar por um
subconjunto distorce os ranks). Sem resultado, a seção diz "No tasks match
this search" em vez de "Every open task is already in the backlog".

A ordem de "Not queued" era indefinida (a query de tasks não tem
`ORDER BY`; valia a ordem física do Postgres, que muda a cada update). Agora
é: prioridade maior primeiro, depois due mais próximo (sem due por último),
depois nome.

As duas listas (fila e "Not queued") mostram prioridade, target e due em
cada linha. Tasks `done` e `cancelled` nunca aparecem em nenhuma das duas:
ambas passam por `OPEN_STATUSES` (a fila em `useBacklogTasks`, os candidatos
em `BacklogList`).

Sugestão do usuário aplicada: o `BacklogToggle` (na linha da task e no
modal) mostra o número da posição na fila no lugar do ícone quando a task
está enfileirada (`useBacklogPosition`, a mesma numeração da view Backlog e
do badge do Today). Uma task com rank mas fora da fila aberta (ex.: rank
órfão de task fechada) mantém o ícone.
**Verificação em produção (2026-10-13) e arrasto impreciso.** `db:push`
aplicado (2 migrations). No navegador, com 4 tasks descartáveis, passaram:
reorder no Today com 2 e com 3 pills ranqueadas, numeração igual entre Today
e view Backlog após concluir uma task da fila, e a view Backlog sem filtros.
Um arraste não registrou e o usuário relatou imprecisão geral: a pill
encolhia para uma linha enquanto arrastada (`TaskPillBody` escondia a 2ª
linha e os badges em `isDragging`), o que deslocava as vizinhas no meio do
gesto e deixava o ponto de pega fora da pill; a pill do grupo Marked também
ficava sem `z-index` e passava por baixo das seguintes.

- ~~Pill encolhe ao arrastar~~ — a pill mantém o tamanho durante o arrasto,
  ganha ring + sombra e sobe no `z-index` (`SortableTaskPill` agora cria o
  stacking context). Muda só `DashboardPage.tsx`; a lógica de drop é a mesma.
- ~~Handle de arrasto no Today~~ (pedido do usuário, 2026-10-13) — como na
  view Backlog, só o ícone de grip inicia o arrasto; o resto da pill é um
  botão que abre a task. Isso também libera o scroll por toque no corpo da
  pill. Custo aceito: o grip ocupa ~16px numa coluna que já é apertada.
- ~~Coluna não recebe o que já é dela~~ (pedido do usuário) — a zona
  `marked-zone` fica `disabled` enquanto a pill arrastada é uma marcada de
  hoje, então ela deixa de competir com as pills vizinhas por `over`. Pills
  esmaecidas (marcadas em dia passado) continuam soltáveis na zona, porque
  soltar uma delas ali re-marca para hoje. Com isso o fallback por
  `collisions` do reorder deixou de ser necessário e foi removido. O
  "disabled" é lido do contexto do dnd-kit dentro do `PillGroup`
  (`ownPillIds`), não de estado da página: um `useState` na página
  re-renderizava tudo ao iniciar o arrasto.
- **Relato aberto: "a pill se arrasta mas para de se mover" (2026-10-13).**
  Não reproduzido. Num harness local com o `DashboardPage` real e eventos de
  ponteiro sintéticos, a pill segue o cursor por 300–400 px e o reorder
  funciona. Medi também que a ativação do arrasto custa ~0,9 s de render em
  dev já na `main` (cascata de 4–5 commits do dnd-kit sobre ~25 pills), e ~2 s
  com o estado de página que acabei de remover; os números em produção não
  são confiáveis (aba oculta, máquina saturada). Se persistir: medir no
  preview com o profiler do Chrome e considerar
  `MeasuringStrategy.BeforeDragging` e `React.memo` nas pills.
- **Ainda não coberto no navegador:** marcar por arraste (Target/Due →
  Marked), reorder com 5 pills, o divisor do Marked sem marcação atual e o
  arraste na view Backlog com task fechada na fila. Caveat do ajuste: com a
  pill inteira durante o arrasto, soltar sobre um slot de horário cobre ~2
  slots e vale o de maior sobreposição (`rectIntersection`); se ficar
  impreciso, o próximo passo é `DragOverlay` compacto preso ao cursor.

---

## Nine unmerged branches — triage before cleanup

started 2026-09-30

`delete_branch_on_merge` was off on `sei-xu/khaos` until 2026-09-30, so every
branch ever merged stayed behind. Turning it on (done, same day) fixes the
future but not the backlog of 56 remote branches it left.

**46 of them are already merged into `main`.** Those are pure clutter and are
safe to delete in bulk — the content is all on `main`. Not done yet: a 46-branch
deletion is worth doing deliberately, and it should come _after_ the triage
below, not before.

**Nine are NOT merged.** This is the part that matters — it is work that never
reached `main`, and deleting them would lose it:

| branch                                        | last commit | commits ahead | files vs main |
| --------------------------------------------- | ----------- | ------------- | ------------- |
| `claude/anthropic-proxy-cleanup`              | 2026-07-13  | 1             | 1             |
| `claude/khaos-telegram-bot-yolc9z`            | 2026-07-23  | 2             | **0**         |
| `claude/review-tasks-stale-priority-f02xyi`   | 2026-08-07  | 1             | 1             |
| `claude/task-logging-broken-5b9exk`           | 2026-08-07  | 1             | 1             |
| `claude/infinite-sections-sorting-na7nql`     | 2026-08-29  | 1             | 3             |
| `claude/task-items-frontend-inclusion-kqu4tm` | 2026-08-29  | 1             | 1             |
| `claude/task-logs-editable-18yaqw`            | 2026-08-30  | 3             | 1             |
| `claude/mobile-task-drag-today-opaf6k`        | 2026-09-04  | 1             | 6             |
| `claude/unificar-targets-view-zm599h`         | 2026-09-19  | 2             | 4             |

Three things stand out:

- `khaos-telegram-bot-yolc9z` shows **zero file difference** against `main`. Its
  content already landed by another route, so it is merge-unreachable but
  functionally dead — the one clearly safe deletion of the nine.
- `claude/review-tasks-stale-priority-f02xyi` is **recovered** — its one
  commit, `add0de3`, is the fix for
  [Daily review — stale in-review prioritization](#daily-review--stale-in-review-prioritization)
  (reopened; it had been marked resolved in 2026-08-07 but never reached
  `main`). Only that commit's `DIGEST_INSTRUCTION` hunk was applied, not a
  merge of the branch — the branch's version of the file still has the
  `deploy` job (`runDeploy` + the three-job doc comment), which was removed
  from `main` on 2026-10-07 per
  [Remover envio de versão de deploy por Telegram](#remover-envio-de-versão-de-deploy-por-telegram);
  merging the branch wholesale would have silently reintroduced it. The
  branch itself is now safe to delete.
- `task-items-frontend-inclusion-kqu4tm` maps to the still-open item
  [Task items — couldn't add from frontend](#task-items--couldnt-add-from-frontend).
  Worth checking whether it holds an attempted fix before anyone restarts that
  work from scratch.
- `unificar-targets-view-zm599h` maps to
  [Unify target pill + input view](#unify-target-pill--input-view), which is
  marked **resolved**. So either the branch is an abandoned earlier take, or a
  slice of that work never made it in. Worth a look either way.

There is also a merged branch literally named
`claude/lost-unmerged-branches-ctk3d3`, which suggests work has been lost this
way before.

Suggested order: triage these nine first (recover, re-open, or confirm dead),
then delete the 46 merged ones in one pass. Nothing has been deleted yet apart
from the two branches of PRs #72 and #74.

---

## Daily review — stale in-review prioritization

started 2026-08-06 · reopened 2026-10-12

Originally approved 2026-08-07 and marked resolved — but the fix
(`add0de3`, "Surface stale in-review tasks first in the morning digest")
never reached `main`. `git merge-base --is-ancestor add0de3 main` came back
false; the commit only ever lived on
`origin/claude/review-tasks-stale-priority-f02xyi`, one of the nine
branches in [Nine unmerged branches — triage before cleanup](#nine-unmerged-branches--triage-before-cleanup).
Confirmed on `main`: `DIGEST_INSTRUCTION` in
`supabase/functions/telegram-notify/index.ts` has no mention of
`in_review` at all. The backlog recorded this as done for over two months
while it never ran.

User request this time (phrased generically — "tarefas em review devem
ser colocadas no drop diário após certo tempo"): same surface as before,
confirmed against this session — "drop diário" is the Telegram morning
digest, not the web `TaskList` sort UI.

~~Recovered the `add0de3` hunk into `DIGEST_INSTRUCTION`: a new "stale
in-review" section, listed first ahead of every other section, most stale
first — staleness read from the task's most recent `moments` row with
`moment_type = 'status'`, `value = 'in_review'` (its `created_at` is the
entry time). Applied as a targeted patch of just that hunk, not a merge of
the branch (see the branch note above for why). The 3-day default is
unchanged from what the user accepted in August, but it's no longer
hardcoded in the prompt text — added `STALE_REVIEW_DAYS` (env var, default
`'3'`, same pattern as the existing `REMINDER_LEAD_MINUTES`), so the
threshold is adjustable via `supabase secrets set` without a code
redeploy. Documented in `supabase/functions/telegram-bot/README.md` (the
`digest` bullet and the secrets table).~~

**Still pending — not done in this PR, part of the delivery, not an
afterthought:** the change only takes effect after
`supabase functions deploy telegram-notify` is run; today's digest is
unaffected until then. Also pending: the manual end-to-end check (a task
4+ days in `in_review` appears first, oldest-first; a task ~1 day in
`in_review` does not appear; no `deploy`-job message reappears; repeat
with `STALE_REVIEW_DAYS=1` and confirm the ~1-day task now shows). No test
suite exists in this repo (`CLAUDE.md`): verification here is
`npm run typecheck` (clean, but doesn't cover `supabase/functions` —
`tsconfig.json`'s `include` is `["src"]`), `npm run lint` (clean on this
branch), and `deno check supabase/functions/telegram-notify/index.ts`
(clean — the only check that actually covers the edited file).

---

## `npm run lint` fails on main

started 2026-09-30

Found while verifying the PWA manifest change, which touches no TypeScript at
all. `npm run lint` exits 1 with **16 problems (11 errors, 5 warnings)**, none
of them from that change. This contradicts `CLAUDE.md`, which documents the
lint gate as "zero warnings tolerated, not just zero errors".

Three groups:

- **9 × `@typescript-eslint/no-explicit-any`**, all in `src/lib/chat/toolsCore.ts`
  (lines 91, 532–592).
- **2 × `react-hooks/set-state-in-effect`** — `AppShell.tsx:302` (closing the
  drawer on route change) and `CommandPalette.tsx:49` (clearing the query when
  the palette opens). Both look like a newer version of the React hooks plugin
  flagging code that was already there, rather than newly written mistakes.
- **5 warnings** — one unused `strokeWidth` arg in `StagingAcademyIcon.tsx`,
  four `react-refresh/only-export-components` in context modules.

Not fixed here: out of scope for the PWA work, and the `any` cluster in
`toolsCore.ts` in particular deserves its own pass rather than a drive-by.
Worth deciding whether these get fixed or whether the rule set gets adjusted —
right now the documented gate and the actual state disagree, which makes the
lint step useless as a signal.

Gotcha noticed in passing: `eslint .` descends into `.claude/worktrees/`, so
while a worktree is checked out there the problem counts come back exactly
doubled (32 instead of 16). Worth an ignore entry if worktrees are used often.

### Investigation — 2026-10-05

The suspicion above is confirmed, and it is not a regression: the history of
`package.json` shows `eslint-plugin-react-hooks` has been pinned at `^7.1.1`
since the repository's **initial commit**. v7's flat `recommended` config ships
the React-Compiler-era rules, and `set-state-in-effect` is `error` there. So
the lint gate has never been green on this repo — the documented "zero
warnings" gate in `CLAUDE.md` describes an intent that was never actually met,
rather than a state that was lost.

Nothing enforces it either: there is no lint job in CI (`.github/workflows/`
holds only `bump-version.yml`), and although `vite-plugin-eslint` is still a
devDependency it is **not wired into `vite.config.ts`**, so the dev server
doesn't lint on save. `npm run lint` is manual-only, which is how 16 problems
accumulated unnoticed.

Per-group root cause:

1. **`no-explicit-any` × 9 in `toolsCore.ts`** — not a typing gap in the
   domain, just friction. `executeTool(deps, rawName, args)` already receives
   `args: Record<string, unknown>`, and each `case` does `const a = args as
any` purely so `a.table` / `a.filters` / `a.limit` read without complaint.
   The file's _first_ case already demonstrates the correct in-house idiom —
   `const a = args as { date?: unknown }` followed by `typeof` guards — so
   this is applying a pattern the file already owns to the other six cases.
   The last two sites are `cleanPayload(obj: any): any` (a recursive JSON
   scrubber that wants `unknown`) and `db.rpc(a.name as any, …)`.
2. **`set-state-in-effect` × 2** — both are "reset state when something
   changes", the exact case React's _You Might Not Need an Effect_ covers.
   Important finding: the escape hatch of adjusting state during render is
   **also blocked**, because the same recommended config enables
   `react-hooks/set-state-in-render` as `error`. Both fixes therefore have to
   remove the `setState` rather than relocate it.
3. **`strokeWidth` warning** — the prop is destructured deliberately, to
   swallow it: the mark is fill-only (`fill="none"` on the `<svg>`,
   `fill={color}` on the paths), so a stroke width would be meaningless on the
   DOM node. Verified by probe that `ignoreRestSiblings` does _not_ cover
   function parameters (the `...rest` sibling doesn't exempt it) but that an
   `_` prefix does, matching the configured `argsIgnorePattern: '^_'`.
4. **`react-refresh/only-export-components` × 4** — the three context modules
   (`activeEntityContext.tsx`, `chat/chatActivityContext.tsx`,
   `processingContext.tsx`) each export a Provider component _and_ its
   consumer hook from one file. Standard, deliberate React practice; the
   warning is only about dev-time HMR granularity.

Also confirmed: `docs/05-roadmap.md` registers no phase this touches, so
nothing here contradicts the roadmap. `eslint .` does lint
`supabase/functions/**`, and those files are currently clean.

### Plan — 2026-10-05

Goal: `npm run lint` exits 0 with zero problems, so the gate `CLAUDE.md`
documents becomes real. Behaviour-preserving throughout — no feature change.

1. **`eslint.config.ts`** — add `.claude` to the top-level `ignores`. Without
   it `eslint .` descends into `.claude/worktrees/` and double-counts every
   problem whenever a worktree exists (the 32-instead-of-16 gotcha above),
   which also means the implementation session can't trust its own counts.
2. **`src/lib/chat/toolsCore.ts`** — replace each `const a = args as any` with
   a locally declared `{ … ?: unknown }` shape plus `typeof` guards, following
   the `list_tasks_marked_for_day` case already in the file. Widen the private
   `assertAllowedTable(table: string)` to accept `unknown` (it is a runtime
   membership check against `ALLOWED_TABLES` anyway, and it is not exported),
   guard `select` / `orderBy` with `typeof x === 'string'`, pass `args`
   straight to `coerceValues` (its parameter is already `Record<string,
unknown>`), and retype `cleanPayload` as `(value: unknown) => unknown`.
   `search_schema` guards `args.query` instead of casting. For `db.rpc(a.name
as any, …)`: try dropping the cast first and only fall back to a narrower
   cast with a one-line justification if the untyped `SupabaseClient` won't
   accept a plain `string`. `executeTool`'s exported signature does **not**
   change, so `src/lib/chat/tools.ts` and
   `supabase/functions/_shared/khaos.ts` are untouched.
3. **`src/components/layout/AppShell.tsx`** — delete the route-change effect
   and derive the overlays instead of storing them: keep the pathname the
   overlay was opened on (`drawerOpenFor` / `chatSheetOpenFor`) and compute
   `const drawerOpen = drawerOpenFor === location.pathname`. Navigating makes
   the comparison false on its own, so the overlay closes with no `setState`
   in either an effect or render. The `localStorage` sidebar effect stays —
   that one is a genuine external-system sync and is not flagged.
4. **`src/components/layout/CommandPalette.tsx`** — drop the `open` prop and
   the `if (!open) return null` early return, and let `AppShell` mount it
   conditionally (`{paletteOpen && <CommandPalette onClose={…} />}`). A fresh
   mount per open means `useState('')` already starts empty, so the
   query-clearing effect is deleted outright rather than rewritten.
5. **`src/components/icons/StagingAcademyIcon.tsx`** — rename the swallowed
   prop to `_strokeWidth` (verified to satisfy `argsIgnorePattern`) with a
   short comment saying why a fill-only mark drops it.
6. **`react-refresh/only-export-components`** — recommendation: _don't_ split
   the three context modules. Splitting Provider from hook would add three
   files and churn 12 import sites to buy a dev-only HMR nicety, against a
   pattern the whole React ecosystem uses. Instead add a `files`-scoped block
   in `eslint.config.ts` covering those modules that passes `allowExportNames:
['useActiveEntity', 'useSyncActiveEntity', 'useChatActivity',
'useProcessingContext']` to the rule — the rule stays `warn` everywhere
   else, and only these named hook exports are exempted. (To verify during
   implementation: `allowExportNames` is supported by the installed
   `eslint-plugin-react-refresh@0.5.3`.)

   **Decided on 2026-10-05: the user chose this option ("seguir com A") — do
   not split the context modules.** This was the one item in the plan that was
   a policy call rather than a defect fix, so it was taken to the user; the
   other five steps have a single correct fix and needed no decision. What the
   warning actually costs was the deciding factor: Vite's Fast Refresh can
   only hot-swap a module whose exports are _all_ components, so with a hook
   exported alongside the Provider, editing one of these three files during
   `npm run dev` triggers a full page reload instead of a surgical swap. That
   is the entire cost — nothing in the build or in production. Splitting would
   have bought nicer HMR on three rarely-edited files in exchange for three
   new files and edited import lines in twelve others, against a Provider +
   hook co-location pattern the whole React ecosystem uses.

**Verification** (there is no test suite in this repo, per `CLAUDE.md` —
verification is typecheck + lint + build + manual checks):

- `npm run lint` → **0 problems**, down from 16. This is the primary gate and
  the whole point of the change.
- `npm run typecheck` → clean. This is what actually proves step 2 is sound:
  removing `any` means every property access in those cases is now checked, so
  a wrong guard surfaces here.
- `npm run build` → clean.
- `deno check supabase/functions/_shared/khaos.ts` — best-effort, since that
  file imports `toolsCore.ts` directly and is outside `tsconfig.json`'s
  `include: ["src"]`. Confirms the Edge-function consumer still typechecks.
- Manual browser checks for steps 3–5, the only user-visible surfaces: mobile
  drawer opens and closes itself on navigating to another route; chat sheet
  likewise; Esc and ⌘K still close the drawer; ⌘K opens the palette with an
  **empty** query after a previous search (the behaviour the deleted effect
  provided); the Staging Academy icon still renders in `FIELDS_CONFIG`.
- Agent smoke test for step 2, exercising the coercion paths the retyping
  touches: a `query_rows` with `filters` as a real array, as a JSON _string_,
  and as a `{column: value}` map, plus one `update_rows` with a `reason` so
  `backfillReason` is covered.

Follow-ups deliberately **not** in scope here, noted so they don't get lost:
adding a lint job to CI (nothing would stop problem #17 from landing
otherwise), and either wiring up or removing the unused `vite-plugin-eslint`
devDependency.

### Implementação — 2026-10-05

Aberta como [PR #77](https://github.com/sei-xu/khaos/pull/77), no branch
`worktree-lint-investigation-planning`. O item segue **aberto** até aprovação.

`npm run lint` agora sai 0 com **zero problemas**, contra os 16 de antes, em
108 arquivos. Os quatro gates passam: `lint`, `typecheck`, `build` e
`deno check supabase/functions/_shared/khaos.ts` (o consumidor Edge, que vive
fora do `include: ["src"]` do tsconfig).

Cinco dos seis passos saíram como planejado. **O passo 3 mudou de mecanismo**,
e essa é a parte que importa revisar:

#### O passo 3 foi feito de outro jeito — o plano tinha um bug

O plano mandava derivar os overlays de uma comparação com `location.pathname`
(`drawerOpen = drawerOpenFor === location.pathname`). Isso tem um defeito real:
**estado velho volta a casar**. Abrir a chat sheet em `/dashboard`, navegar
para `/tasks` (fecha, correto) e voltar para `/dashboard` faz a sheet reabrir
sozinha, porque `chatSheetOpenFor` continua valendo `/dashboard`. No mobile é
fácil de alcançar. Trocar para `location.key` não resolve: o botão Voltar
restaura a entrada antiga do histórico com a chave original.

A saída idiomática de verdade — remontar uma subárvore via `key` — exigiria
reestruturar o `AppShell`, porque as regiões que dependem de `drawerOpen` e
`chatSheetOpen` estão espalhadas pelo render (backdrop, painel do drawer,
botão hambúrguer, FAB do chat e a bottom-sheet). Reestruturação, não ajuste,
numa mudança que deveria preservar comportamento.

Então o efeito **ficou como estava**, com uma supressão estreita
(`eslint-disable` em volta das duas linhas de `setState`) e um comentário
explicando por que as duas alternativas sem efeito não servem. O código do
drawer/sheet ficou byte-equivalente ao que já roda em produção. Trocar um
warning de lint por um bug de reabertura de overlay não valeria a pena.

Nota de mecânica: a diretiva precisa ficar colada na linha do `setState` — um
`eslint-disable-next-line` antes do `useEffect` não suprime nada, porque a
regra reporta na linha da chamada, não na do hook.

#### Os outros cinco

1. ~~`.claude` entrou nos `ignores` do eslint.~~ Confirmado: 108 arquivos
   lintados, nenhum sob `.claude`, sem contagem dobrada.
2. ~~Os 9 `any` do `toolsCore.ts` saíram~~, trocados por shapes locais
   `{ …?: unknown }` com guards `typeof`, seguindo o idioma que o próprio
   arquivo já usava no primeiro `case`. O `db.rpc` aceitou `string` sem cast
   nenhum, então o fallback previsto não foi necessário.
3. ~~`CommandPalette` agora é montada condicionalmente pelo `AppShell`~~ e
   perdeu a prop `open`, o early-return e o efeito que limpava a query.
   Verificado no browser: ⌘K abre com a busca **vazia** depois de uma busca
   anterior. Ganho de brinde — o `autoFocus` só dispara na montagem, então
   antes a paleta não refocava ao reabrir; agora refoca.
4. ~~`strokeWidth` virou `_strokeWidth`~~ no `StagingAcademyIcon`. Ícone
   verificado renderizando no app.
5. ~~Isenção `allowExportNames` para os três módulos de contexto~~, como
   decidido. Verificado que a isenção é **por nome, não por arquivo**: um
   export não listado dentro de um arquivo de contexto continua avisando, e a
   regra segue disparando em qualquer outro arquivo do app.

#### Verificação

Além dos quatro gates: smoke test do executor com um `db` falso injetado via
`ToolDeps` — 22 checks cobrindo `filters` nas três formas que o modelo emite
(array, string JSON e mapa `{coluna: valor}`), o alias `set`, as coerções de
`ascending`/`limit` vindos como string, o cap de 40 no limit, a rejeição de
tabela fora da allowlist (incluindo não-strings) e o `backfillReason`. Não
tocou o banco e **não ficou no repo**, porque o `CLAUDE.md` diz para não
inventar suíte de testes.

No browser: app carregado em dev, paleta e ícone verificados, console sem
erros (só os warnings pré-existentes de future flag do React Router). O
drawer/sheet não foi re-testado de propósito — seu código não mudou.

Duas coisas que ficaram **fora** de propósito, e seguem abertas: não há job de
lint no CI, então nada impede o problema nº 17 de entrar; e o
`vite-plugin-eslint` continua como devDependency sem estar ligado ao
`vite.config.ts`. Também não rodei `npm run format`: os três arquivos maiores
que toquei já estavam fora do padrão do prettier **antes** desta mudança, e
formatá-los agora inflaria o diff com linhas que nada têm a ver com o lint.

### Investigação e implementação — 2026-10-12

Pedido chegou com `npm run lint` já verde (confirmado de novo em `main`,
`9549583`/v2.0.3: 112 arquivos, 0 problemas) — os 16 problemas históricos
foram zerados pela PR #77. Não há PR aberta nem branch com lint quebrado.
Então o que restava de "problemas de lint" eram os dois follow-ups que a
#77 deixou de propósito fora de escopo, mais duas pendências novas achadas
nesta investigação:

- ~~**Não havia job de lint no CI**~~ — `.github/workflows/` só tinha
  `bump-version.yml`; nada impedia uma regressão de entrar em `main` sem
  ninguém notar.
- ~~**`vite-plugin-eslint` seguia como devDependency morta**~~, não ligada
  ao `vite.config.ts` (confirmado lendo o arquivo: só `react`, `tailwindcss`
  e `mkcert`). Pacote sem release desde 2022, que linta dentro do hook
  `transform` (fonte confirmada: `new ESLint(opts)` + `lintFiles` por
  módulo, com `failOnError` derrubando o dev server) — custo em todo HMR e
  risco de dev server morrendo por erro de lint.
- **Achado novo:** `eslint` e `@eslint/js` nunca foram devDependencies
  declaradas — `npm ls eslint` mostrava `eslint@9.39.4` só por
  transitividade (via `eslint-plugin-react-hooks`, `typescript-eslint`,
  `eslint-plugin-react`, `react-refresh`, `simple-import-sort` e o próprio
  `vite-plugin-eslint`), e `eslint.config.ts` importa `@eslint/js` contando
  com hoisting. O gate inteiro dependia de pacote fantasma: um bump que
  mude a árvore de deps (ou a remoção do `vite-plugin-eslint` acima) podia
  deixar `npm run lint` sem binário.
- **Achado novo:** `eslint-plugin-simple-import-sort@^13` está declarado
  mas nunca registrado em `eslint.config.ts` — devDependency morta, mesma
  categoria do `vite-plugin-eslint`.

**Feito nesta PR**, sem tocar nenhum arquivo em `src/`:

1. `package.json` — declaradas `eslint` e `@eslint/js` como devDependencies
   diretas (`^9.39.4`, a versão que já rodava), para o gate parar de
   depender de hoisting transitivo.
2. `package.json` — removido `vite-plugin-eslint`. Decisão registrada:
   recomendo **não** ligá-lo ao `vite.config.ts` (a outra opção do
   follow-up) — sem manutenção desde 2022, linta em `transform` (custo a
   cada HMR) e derruba o dev server num erro de lint; o passo 3 abaixo já
   cobre o gate de verdade, e o sinal em tempo de edição vem do ESLint do
   editor. Se um dia quiser lint no dev server, o caminho é
   `vite-plugin-eslint2` ou `@nabla/vite-plugin-eslint`, mantidos e
   compatíveis com flat config — fica anotado aqui, não executado.
3. `.github/workflows/lint.yml` (novo) — job `verify` em `ubuntu-latest`:
   checkout, `setup-node@v4` (Node 22, `cache: npm`), `npm ci`,
   `npm run lint`, `npm run typecheck`. Gatilhos: `pull_request` e `push`
   para `main` (cobre também o commit `chore: release vX.Y.Z` do
   `bump-version.yml`), `concurrency` por ref com `cancel-in-progress`.
   Typecheck entrou junto porque também não tinha gate nenhum (o build usa
   `esbuild` e não checa tipos).
4. `package.json` — removido `eslint-plugin-simple-import-sort`, nunca
   registrado no `eslint.config.ts`. Ligá-lo reordenaria imports em ~112
   arquivos — diff enorme e sem relação com este item; fica anotado como
   item separado caso haja interesse real em ordenação de imports.

Checagens de contexto: `docs/05-roadmap.md` não registra fase de CI/lint,
então nada aqui contradiz o roadmap; `lockfileVersion` 3 (`npm ci` ok); o
pacote `supabase` não tem `postinstall` que atrapalhe CI; o ignore de
`.claude` já estava no `eslint.config.ts`, então a contagem não dobra.

**Verificação**: `npm run lint` → 0 problemas em 112 arquivos (mesma
baseline), agora com `eslint`/`@eslint/js` como dependência direta e não
só transitiva; `npm ci` do zero confirma que o lockfile reescrito instala e
que remover `vite-plugin-eslint` não levou o binário do `eslint` junto —
esse é o teste que de fato valida os passos 1, 2 e 4; `npm run typecheck`
e `npm run build` limpos provam que tirar `vite-plugin-eslint` do
`package.json` não afeta o build (nunca esteve no `vite.config.ts`);
`npm run dev` sobe e serve o app. Na PR: job `verify` precisa estar verde;
teste negativo (um `console.log` descartável, que `no-console` reporta
como warning e `--max-warnings 0` transforma em falha) confirma que o job
fica vermelho quando deveria, depois removido.

Segue **aberto** até aprovação — a recomendação do passo 2 (não ligar
`vite-plugin-eslint`) e a remoção do `simple-import-sort` são decisões que
valem checar com o usuário antes de fechar.

---

## Assistente sugere projeto, seção e estimativa ao criar tarefa

Hoje, se o usuário pede "cria uma tarefa X" sem dizer projeto/seção, a IA
insere direto: `section_id` e `estimate` são ambos nullable no schema, então
o insert passa sem erro e o resultado é uma tarefa órfã (sem seção) e sem
estimativa — sem nenhum aviso. O prompt (`SYSTEM_INSTRUCTION`) nunca cobria
esse caso, e as tools disponíveis eram só as genéricas de CRUD, sem
agregação — derivar "quanto costuma levar algo parecido" por `query_rows`
bruto custaria várias rodadas de tool use contra o teto `MAX_TOOL_ROUNDS = 6`.

Duas tools de leitura novas em `toolsCore.ts` (compartilhadas pelo app web e
pelo bot do Telegram, já que ambos importam o mesmo módulo):

- `suggest_task_placement({ name, limit? })` — devolve a hierarquia ativa
  (field→project→section, não deletada, status fora de done/cancelled) com
  contagem de tarefas abertas e última atividade por seção/projeto como
  critério de desempate. Deliberadamente sem score lexical — o casamento do
  nome com as seções/projetos é feito pelo próprio modelo, já que os nomes
  misturam português e inglês.
- `suggest_task_estimate({ name, section_id?, project_id? })` — cascata de
  base de comparação (mesma seção → mesmo projeto → `work_tag` em comum via
  `work_tag_entities` → palavras do nome), soma os `task_logs` fechados das
  tarefas `done` encontradas e devolve mediana/média de minutos reais, a
  mediana do `estimate` dessas tarefas, até 10 amostras, e qual base foi
  usada — ou `{basis: 'none', n: 0}` quando não há nada comparável.

Novo bloco no `SYSTEM_INSTRUCTION` ("TASK CREATION — PLACEMENT AND
ESTIMATE"): ao criar tarefa sem projeto/seção, chamar `suggest_task_placement`
antes de inserir, propor a melhor colocação + até duas alternativas numa
linha curta, com a estimativa de `suggest_task_estimate` sempre dizendo a
base (ou marcando como chute quando `n = 0`), e só criar depois da
confirmação. Dois atalhos para criar direto, só informando a escolha: o
usuário já disse algo como "só adiciona", ou o prefixo `[UI Context: user is
currently looking at ...]` (que o `useChatAgent.ts` já injeta, mas que o
prompt nunca explicava) já aponta um projeto/seção. Se nada servir, a IA
propõe criar uma seção/projeto novo ou deixar a tarefa sem seção, nunca
escolhendo em silêncio. Ao gravar `estimate`/`section_id` a partir dessas
sugestões, o `reason` passado documenta a base, fechando com a regra de
`reason` que já existia para o `moment_note`.

Fecha uma fatia do item "Aprendizado histórico" do roadmap (sugestão de
estimativas a partir de `task_logs`) sem contradizer nada já registrado ali
— ver `docs/05-roadmap.md`. Fora de escopo: `QuickAddBar`/`quickAdd.ts`
(parsing client-side sem IA), qualquer RPC ou migração nova, e `section_id`
segue nullable (tarefa sem seção continua válida).

Verificação: `npm run typecheck`, `npm run lint` e `npm run build` limpos
(sem suíte de testes no repo); `deno check
supabase/functions/telegram-bot/index.ts` limpo, confirmando que
`toolsCore.ts` continua sem imports de runtime e bundla no Deno sem a
extensão `.ts` explícita. Checagem manual do fluxo completo (pedir tarefa
sem projeto, com `[UI Context]` aberto, com seção explícita, e com nome sem
histórico comparável) ainda pendente — fica para quem revisar o PR testar no
app/Telegram antes de aprovar.

---

## Today: reordenar pills sem posição na fila (Marked)

Início: 2026-10-14. Aberto, aguardando decisão de desenho.

**Relato do usuário.** No Today, em produção e no preview do #93, "não
consigo soltar e mudar a ordem" na coluna Marked; antes disso, "nada se move
na coluna marked" e "a tarefa se arrasta mas para de se mover".

**Causa identificada (2026-10-14).** Não é desempenho nem o handle: só as
pills de hoje que **já estão na fila** (`backlog_rank` não nulo) são
ordenáveis (`markedRankedCurrent`, dentro do `SortableContext`). As demais
(`markedUnrankedCurrent` e as esmaecidas de dia passado) são
`TaskPill` simples: seguem o cursor, mas as vizinhas não abrem espaço e o
drop sobre outra pill só "marca" (já marcada, então não muda nada). No Today
real do usuário quase todas as marcadas estão sem posição (no preview, 1 de
25 tinha número), então o gesto parece quebrado. Testes com mouse real no
preview passaram justamente porque usaram pills já enfileiradas.

**Opções (a decidir).**

- **A — ordenar qualquer pill de Marked e enfileirar ao soltar.** Todas as
  marcadas de hoje entram no `SortableContext`; ao soltar, a pill (e as sem
  posição acima dela) ganha `backlog_rank` na ordem mostrada, encaixada na
  fila global sem embaralhar as não marcadas. Recomendada: é o que o gesto
  promete e mantém uma só fonte de ordem.
- **B — enfileirar automaticamente ao marcar para hoje** (entra no fim da
  fila). Simples, mas só vale daqui para a frente: as marcadas atuais
  continuam sem posição até um backfill.
- **C — só deixar claro** (pills sem posição sem handle ativo, com dica
  "adicione ao backlog para ordenar"). Barato, não resolve a necessidade.

**Decisão (2026-10-14): A.** Implementada no PR #93 (branch
`worktree-fix-dnd-pill-drag-precision`), ainda sem verificação no navegador:

- ~~Todas as marcadas de hoje ordenáveis~~ — passam a estar no mesmo
  `SortableContext`, com ou sem número; as esmaecidas (dia passado) ficam
  fora (soltar uma na zona re-marca para hoje).
- ~~Regra de ranks~~ — `planMarkedReorder` (função pura em
  `src/lib/backlogRank.ts`): a pill solta e as sem posição acima dela entram
  na fila na ordem mostrada, encaixadas logo depois da pill com posição
  acima (ou antes da primeira abaixo, ou no fim da fila), sem cruzar tasks
  não marcadas; as já enfileiradas mantêm o rank e as abaixo do ponto de drop
  não são tocadas. Se o espaço entre ranks ficar pequeno demais, cai em
  rebalanceamento completo da fila.
- Verificação da função pura (esbuild + node): 6 cenários — sem posição
  entre com posição, para o topo, com posição abaixo de uma sem posição,
  duas sem posição trocadas, fila vazia, com posição subindo — todos como
  esperado, mais o caso de gap curto (rebalance).
- **Falta:** teste no preview com tasks `QA backlog` sem posição (sem
  posição entre sem posição; sem posição sobre com posição; desfazer pelo
  toggle). Efeito colateral aceito: reordenar enfileira; o toggle do backlog
  tira da fila com um clique.

---

## Campo de due: digitar o ano reinterpreta a cada dígito

Início: 2026-10-14. Aberto, bug de baixa gravidade (encontrado nos testes de
navegador do #93, não relacionado a ele).

No modal da task, o campo Due (`dd/mm/aaaa`) reinterpreta o valor a cada
dígito digitado no ano: digitar `13102026` resultou em `13/10/1902`, e
digitar `2026` sobre o ano gerou `1906`. As setas para cima no segmento do
ano também partem do valor já deformado (ficou `1907` depois de 120
incrementos de `1906`). Suspeita: o `onChange` do `<input type="date">`
persiste cada valor parcial (`0002`, `0020`, `0202`…) e o estado reescreve o
campo com o ano normalizado a dois dígitos (`0002` → `1902`) antes de o
usuário terminar de digitar.

**Direção.** Manter um rascunho local do campo e só persistir quando a data
estiver completa e válida (ano com 4 dígitos), ou no `blur`; limpar um
segmento (`Backspace`) já zera o valor corretamente e deve continuar assim.
Convém checar se o editor de target (mesmo tipo de campo) tem o mesmo
sintoma.

**Nota de ligação (2026-11-17):** mesma família de bug que
[Editar nome da seção: input salva a cada toque e embaralha a digitação](#editar-nome-da-seção-input-salva-a-cada-toque-e-embaralha-a-digitação)
(persistir valor parcial a cada tecla) — lá eram inputs de texto
totalmente controlados pelo servidor, aqui é um `<input type="date">`
reinterpretando dígito a dígito. A correção lá (rascunho local +
debounce) não se aplica direto aqui porque o problema não é round-trip
lento, é o próprio `<input type="date">` normalizando um valor ainda
incompleto; este item segue com direção própria.

---

## Assistente detecta mudanças no banco e sugere próxima ação

started 2026-10-24

Pedido do usuário: o assistente deve perceber qualquer mudança feita no
banco (não só pelo chat) para poder sugerir uma ação em seguida — exemplo
dado: sugerir que uma tarefa seja feita logo após uma similar ser marcada
como concluída **no modal**, não pelo próprio assistente.

**Investigação.** Não era bug, era requisito: o feed de moments já existia
(tabela `moments` + triggers) e já havia um consumidor em background
(oversight agent), mas três coisas bloqueavam o comportamento pedido — (1)
cobertura incompleta do feed (routines sem trigger nenhum, `task_items` sem
trigger mesmo já sendo tool permitida, soft-delete invisível por todos os
triggers terem guarda `deleted_at IS NULL`, rename/reparenting sem moment);
(2) nada empurrava uma mudança para o assistente — `runTurn` só rodava em
mensagem do usuário e no bootstrap, sem Realtime em lugar nenhum, e o
caminho existente (oversight agent) tinha ~15min de latência e um filtro que
descartava a maioria dos lotes; (3) atribuição não confiável — um watcher
ingênuo ecoaria as próprias escritas do assistente, já que `insert_moment`
nunca setava `authored_by` e o default `'user'` valia também para o
assistente. Achado colateral: `schema.sql` (e o embed Deno gerado dele)
estavam desatualizados em relação ao banco real (faltavam `today`/
`notToday`/`backlog` no enum, `tasks.backlog_rank`, etc.) — a tool
`search_schema` não conseguia informar o vocabulário completo.

**Implementação (~~9 passos aprovados~~, todos feitos).**

- ~~Migrations `20261024000000`/`20261024010000` (+ `20261024020000`, fix
  encontrado só no smoke test: `insert_moment` tinha seu próprio whitelist
  de coluna, separado de `moment_entity_column()`, e não sabia de
  `routine_id`): cobertura total do feed — `created`/`renamed`/`active`
  (status) para `routines`, `deleted` fora da guarda `deleted_at IS NULL`
  para tasks/sections/projects, `renamed` e `moved` (reparenting) para
  tasks/sections/projects, `item` para `task_items` contra o `task_id` pai.
  `events` continua sem moments (exclusão deliberada, documentada, não
  tocada) e reorder dentro do backlog continua silencioso.~~
- ~~Desvio do plano original, documentado na própria migration: `routines`
  não tem coluna `due`/`status`/`priority` (só `active`) — "mudar status de
  uma routine" foi implementado contra `active` (`status` moment
  `active`/`paused`), e não há trigger de `due`/`priority`/`deleted` para
  routines porque as colunas não existem.~~
- ~~`moments` entrou na publicação `supabase_realtime`; tabela
  `assistant_nudges` para disparo único entre abas (mesma ideia de
  idempotência de `telegram_notifications`).~~
- ~~`stampAssistantMoments` (era `backfillReason`) em `toolsCore.ts`: toda
  escrita do assistente via `insert_row`/`update_rows` agora estampa
  `authored_by='assistant'` nos moments resultantes incondicionalmente (não
  só quando havia `reason`) — fecha o requisito de atribuição.~~
- ~~`src/lib/chat/changeWatcher.ts` (lógica pura — gate determinístico
  `isNudgeWorthy`, buffer com janela de silêncio, cooldown/teto por hora,
  formatação do prefixo) + `src/hooks/useDbChangeFeed.ts` (Realtime com
  fallback de poll de 60s, supressão durante turno em voo + janela de
  graça, claim via `assistant_nudges`). Primeira lógica pura do repo a
  justificar um test runner — `vitest` configurado, `npm run test`, 16
  testes em `changeWatcher.test.ts` escritos antes da implementação.~~
- ~~`useChatAgent.ts` roda o turno com prefixo `[DB Change: ...]` via
  `runWithUserContent(..., {silent:true})`, mesmo padrão do bootstrap;
  prefixo removido de `uiMessages` para não virar bolha vazia.
  `chatActivityContext.tsx` generalizado (`markOpenerUnseen` →
  `markAssistantUnseen`, `hasUnseenOpener` → `hasUnseenAssistantMessage`) e
  `AppShell.tsx` atualizado — mesmo badge para opener e nudge.~~
- ~~Seção `REACTING TO DATABASE CHANGES` em `prompts.ts`: explica o prefixo,
  autoriza responder com nada, pede uma próxima ação concreta via
  `suggest_next_task` em vez de narrar a mudança de volta.~~
- ~~Tool `suggest_next_task` em `toolsCore.ts`: sucessor em `tasks_sequence`
  → irmã na mesma seção → `work_tag` em comum → cabeça do `backlog_rank`,
  mesma convenção de `basis`/`{basis:'none', n:0}` de `suggest_task_estimate`.~~
- ~~`npm run db:dump` bloqueado neste ambiente (precisa de Docker, que não
  está disponível na sandbox) — `schema.sql`,
  `supabase/functions/_shared/schema.sql.ts` e `src/lib/database.types.ts`
  foram atualizados manualmente para refletir o estado real do banco
  (confirmado por smoke test com `supabase db query --linked`), incluindo
  o que já estava desincronizado antes desta PR (enum `today`/`notToday`/
  `backlog`, `tasks.backlog_rank`). Rodar `npm run db:dump` com Docker
  disponível continua recomendado na próxima oportunidade para validar essa
  reconstrução manual contra um dump real.~~
- ~~Docs (`01-database.md`, `03-ai.md`, `05-roadmap.md`) e este item.~~

Verificado por smoke test direto no banco linkado (`Khaos`,
`clgycvshoqiczgdfxnyi`): linhas de teste criadas/alteradas/apagadas, moments
resultantes conferidos um a um, depois removidas (hard delete) — nenhum
dado de teste ficou no banco. `npm run typecheck`, `npm run lint` e
`npm run test` cobrem o resto; o fluxo fim-a-fim (marcar done no modal e
ver a sugestão aparecer) e a degradação do Realtime para poll não puderam
ser verificados em browser real nesta sessão (sandbox sem navegador) — só
por leitura de código e pelo smoke test SQL.

---

## Chat do assistente derruba o app ao abrir no mobile

started 2026-10-28

Usuário reportou: o chat de assistente não abre ao clicar na notificação em
mobile — a tela simplesmente fica em branco.

**Causa-raiz.** Não é layout nem alvo de toque: é um throw síncrono dentro de
um `useEffect`, sem error boundary em `src/main.tsx` para contê-lo, então o
React desmonta a árvore inteira — por isso "tudo some". `useDbChangeFeed`
(`src/hooks/useDbChangeFeed.ts`) assinava sempre o mesmo tópico Realtime fixo
(`'db-change-feed'`). `@supabase/realtime-js` 2.108.2 não cria um canal novo
quando já existe um com o mesmo tópico — devolve o existente
(`RealtimeClient.channel()`) — e `RealtimeChannel.on()` lança `Error` se esse
canal já está `joined`/`joining` e o tipo é `postgres_changes`. O rail direito
do `AppShell` mantém seu `ChatPanel` montado mesmo no mobile (só `hidden`/
`lg:flex` em CSS), então abrir a bottom-sheet monta um **segundo**
`ChatPanel` → segundo `useChatAgent` → segundo `useDbChangeFeed`, que explode
na segunda montagem. O mesmo defeito existia no desktop pela rota
`/assistant` (outro `ChatPanel` montado enquanto o rail `lg:` segue vivo) —
não era exclusivo do mobile, só mais fácil de disparar lá porque qualquer
toque na bolha de notificação monta a sheet.

Dois agravantes no mesmo caminho, encontrados na investigação: (a) o cleanup
chamava `supabase.removeChannel(channel)` com um tópico compartilhado,
podendo remover o canal de outra instância ainda viva; (b)
`saveHistory(updatedHistory)` em `useChatAgent.ts` não era aguardado antes de
`markAssistantUnseen()` no turno de nudge/bootstrap, então a sheet
recém-montada podia carregar o histórico de antes do nudge.

**Correção.** `useDbChangeFeed` deixou de montar o canal Realtime
diretamente; a fiação (subscribe + fallback de poll + cleanup) saiu para um
novo módulo injetável, `src/lib/chat/momentFeed.ts`
(`subscribeToMomentFeed(client, params)`, no padrão `ToolDeps` já usado em
`toolsCore.ts`), que gera um tópico próprio por chamada
(`'db-change-feed-<n>'` via contador de módulo) em vez do tópico fixo —
`RealtimeClient.channel()` sempre cria um canal novo, `.on()` nunca é
chamado sobre um canal já inscrito, e o `removeChannel()` de uma instância só
derruba o canal dela mesma. Não foi preciso coordenar instâncias: o claim em
`assistant_nudges` (insert de `last_moment_id`) já garante no máximo um turno
de nudge por lote mesmo com N watchers — o custo extra é só poll/subscribe
duplicados, aceitável para as 2-3 instâncias possíveis (rail + sheet, ou
rail + `/assistant`).

Um error boundary (`src/components/layout/ErrorBoundary.tsx`) foi adicionado
na raiz (`src/main.tsx`, envolvendo `PasswordGate`) para que um throw futuro
em qualquer efeito/render falhe como tela de erro com botão de reload, não
como app inteiro apagado — o que converteu este bug de canal específico em
"tudo some". E `saveHistory` em `useChatAgent.ts` passou a ser `await`ado
antes de `markAssistantUnseen()` sinalizar a notificação, fechando a corrida
do histórico.

**Testes.** A lógica pura já cobria `changeWatcher.ts`, mas não a fiação com
o Supabase, que é onde o bug morava. `src/lib/chat/momentFeed.test.ts` (6
testes, escritos antes da implementação) usa um client falso que reproduz a
semântica real do `realtime-js` (reuso de canal por tópico + throw em `.on()`
após `subscribe()` quando o tópico é compartilhado) e prova: duas assinaturas
concorrentes não lançam; cada uma recebe um tópico distinto; o `stop()` de
uma não remove o canal da outra; uma segunda assinatura entrando antes do
`SUBSCRIBED` da primeira continua funcionando; e o fallback de poll dispara
se o canal nunca chega a `SUBSCRIBED` dentro da janela de graça. Não foi
adicionado `jsdom`/`@testing-library/react` — `vitest` roda em ambiente
`node`, sem nenhum dos dois, e o teste cobre a fiação (client injetado)
sem precisar montar componentes React.

**Verificação.** `npm run typecheck`, `npm run lint` (zero avisos) e
`npm run build` limpos; `npm run test` com os 6 testes novos + os 16 já
existentes de `changeWatcher.test.ts` (22 no total) passando. Checagem
manual em browser real com Realtime de fato `SUBSCRIBED` (viewport mobile
com a sheet aberta e o rail ainda montado, e viewport desktop navegando para
`/assistant`) não pôde ser feita nesta sessão (sandbox sem acesso ao
Supabase linkado); recomendo essa checagem depois do merge antes de
considerar o item fechado — a sandbox usada na investigação original tinha,
coincidentemente, um socket Realtime que nunca chegava a `joined`, o que
mascarou o bug lá (o `stateCheck` do `.on()` real só dá falso quando o canal
já está `joined`/`joining`).

Não contradiz `docs/05-roadmap.md` — a detecção de mudanças de banco já
registrada como concluída continua concluída; isto é correção de defeito
dentro dela.

### Revisão do PR #98 — 2026-10-29

A revisão automatizada levantou um bloqueante: o tópico-por-instância
conserta o throw, mas troca o crash por **dois watchers simultâneos no
caminho normal**. Como o rail é `hidden`/`lg:flex` (CSS), abrir a sheet no
mobile ou entrar em `/assistant` no desktop passava a ter duas instâncias de
`useChatAgent` vivas — cada uma com seu `ChangeBuffer`, seu cooldown, seu
cursor de poll e seu `messages`. O único dedup era o claim em
`assistant_nudges` por `last_moment_id`, que só desempata se as duas fecharem
o lote no mesmo último moment; com uma linha chegando na defasagem de até 1s
entre os `flushTimer`, ou com o fallback de poll (cursores e intervalos de 60s
independentes), passavam dois inserts → dois turns de nudge sobrepostos, duas
chamadas de modelo e dois `saveHistory` concorrentes sobre a mesma linha
`chat_history`, last-write-wins.

**Decisão (usuário, 2026-10-29): içar o agente para um provider** — a opção
que ataca a causa, em vez de singleton com refcount no `momentFeed` ou de
endurecer o dedup no servidor. As duas alternativas consertariam só o nudge e
deixariam vivo o bug irmão: o `ChatPanel` da sheet carrega histórico no mount
e nunca mais atualiza, então um nudge que chegasse com a sheet aberta ficaria
invisível até reabrir.

`src/lib/chat/chatAgentContext.tsx` (novo) expõe `ChatAgentProvider` +
`useChatAgentContext`; é o único lugar que chama `useChatAgent`, e os três
`ChatPanel` (rail, sheet, `/assistant`) passaram a ser views do mesmo agente.
Com isso cai para um: um `useDbChangeFeed`, um `messages`, um `saveHistory`.

Dois desvios deliberados em relação ao plano do comentário, por serem
melhores do que o que foi sugerido lá:

- **O provider mora no `AppShell`, não no `main.tsx`.** As rotas
  `/dev/vortex/*` renderizam fora do shell e não têm chat nenhum; um agente
  ali carregaria histórico e poderia disparar o turno de abertura sem ninguém
  olhando. No `AppShell` a vida do agente fica idêntica à que o `ChatPanel` do
  rail já tinha. O provider ficou _acima_ do layout (`AppShell` só devolve
  `<ChatAgentProvider><AppShellLayout /></ChatAgentProvider>`), para que uma
  mudança de estado do agente re-renderize só os painéis que leem o contexto —
  `<AppShellLayout />` é o mesmo elemento entre esses renders, então o React
  pula o resto do shell. Sem isso, um turno em andamento re-renderizaria a
  página inteira a cada mensagem.
- **`bootstrapClaimedThisLoad` foi mantido**, não deletado. A flag existia
  para arbitrar entre duas instâncias concorrentes, o que acabou; mas ela
  também impede, incidentalmente, que o turno de abertura rode de novo quando
  o `AppShell` remonta (ir para `/dev/vortex/*` e voltar) com o histórico
  ainda vazio — o caso em que o primeiro bootstrap falhou ou não produziu
  texto. Deletá-la reabriria esse caminho; o comentário dela foi reescrito
  para dizer o que ela guarda agora.

O tópico-por-chamada do `momentFeed.ts` **ficou**: já não é o que conserta o
crash (o provider é), mas mantém o módulo seguro de chamar mais de uma vez —
remontagem do StrictMode e qualquer segundo chamador futuro — e é o que os
testes cobrem. Os comentários do `momentFeed.ts` e do `useChatAgent.ts` que
descreviam o conserto como sendo o tópico foram corrigidos.

A revisão também apontou, como não-bloqueante, que
`momentFeed.test.ts`'s `'still works if a second subscription races in before
the first channel is SUBSCRIBED'` não tinha nenhum `expect` — só falhava se
algo lançasse, cenário já coberto pelo primeiro teste, e o array `rows` que
ele montava nunca era lido. Corrigido: o `FakeChannel` passou a guardar os
handlers e expõe `emitInsert`, e o teste agora afirma que os dois canais
chegaram a `'joined'` e que cada assinatura só ouve o seu (sem crosstalk).
22 testes seguem passando.

`npm run typecheck`, `npm run lint` (zero avisos — `eslint.config.ts` ganhou
`chatAgentContext.tsx` e `useChatAgentContext` na exceção de
`react-refresh/only-export-components`, igual aos outros três módulos de
contexto), `npm run build` e `npm run test` limpos. **A checagem manual em
browser segue pendente** e agora cobre mais coisa: com Realtime de fato
`SUBSCRIBED`, abrir a sheet no mobile com o rail montado, navegar para
`/assistant` no desktop, e confirmar que uma mudança feita fora do chat
produz **um** nudge (não dois) e que ele aparece na sheet aberta.

### Segunda revisão do PR #98 — 2026-11-03

Passada de revisão sobre o estado final (pós-`ChatAgentProvider`). Nenhum
achado de comportamento: o provider único resolve o bloqueante da passada
anterior, `momentFeed.ts` segue seguro para N chamadas, e `typecheck`, `lint`
(zero avisos) e `test` (64 testes, incluindo os de outros worktrees varridos
pelo vitest) passam limpos.

Um único conserto, em teste: o `it('does not remove the other subscription
channel on stop')` de `momentFeed.test.ts` guardava os **dois** tópicos num
`Set` e só afirmava que o tópico sobrevivente estava nesse conjunto — uma
assertiva vazia, verdadeira mesmo se o `stop()` da primeira assinatura
tivesse derrubado o canal da segunda, que é exatamente o que o teste existe
para descartar. Agora ele captura o tópico da segunda assinatura (a ordem de
inserção no `Map` do client falso é a ordem de subscrição) e afirma que o
canal restante é esse. Mesmo gênero do achado não-bloqueante da passada
anterior, no teste vizinho.

A **checagem manual em browser segue pendente** e inalterada: é o que falta
para fechar o item.

---

## Versionamento do khaos: bump no PR, não por workflow

started 2026-10-29

Pedido do usuário: rever a regra de bump porque as versões subiam rápido
demais. No Ḫprj a regra passou a ser SemVer de verdade (PR sei-xu/hprj#92:
cliff deixa de gerar MAJOR; MAJOR só por breaking change declarado e
aprovado). O khaos tinha uma regra própria, em conflito com a do Ḫprj: o
`.github/workflows/bump-version.yml` subia o patch depois de **todo** merge
em `main` e commitava `chore: release vX.Y.Z` direto na branch, sem olhar o
que mudou — e dobrava o bump nos PRs que o Ḫprj já bumpa.

O que esta PR faz: remove o workflow; o bump passa a ser feito no próprio PR
(pelo Ḫprj, ou à mão em PR manual), como no etto e no Monēta. Atualizados o
`CLAUDE.md` (seção "Versioning"), a seção "Release versioning" do
`supabase/functions/telegram-bot/README.md` e o comentário do `lint.yml`.
`package.json` foi para 3.1.6 (patch: só infra e docs).

Efeito colateral a conhecer: sem o workflow, um PR manual que esquecer o bump
não muda a versão. Também não há mais tags `vX.Y.Z` automáticas nem o commit
`chore: release`. As entradas antigas deste backlog que dizem "manter o bump
fora das PRs" descrevem a regra anterior.

Pendente: o usuário dizer **"approved"**. Não verificado: o fluxo real do
Ḫprj bumpando um PR do khaos depois desta mudança (só confere no próximo
PR gerenciado).

---

## Integração bidirecional com o Google Calendar (somente eventos fixed)

started 2026-10-12

Pedido do usuário (`user_request`): criar integração com o Google Calendar.

**Requisito decidido pelo usuário (2026-10-12), respondendo pergunta de
esclarecimento da rodada anterior:** integração **bidirecional**, restrita a
`events.event_type = 'fixed'`. `scheduled` e `routine` nunca sincronizam —
nada vindo do Google pode se materializar como `scheduled`/`routine`, e
eventos desses dois tipos nunca saem do Khaos. Essa é a regra mais importante
da feature.

**Investigação.** `fixed` já é definido no enum como "compromisso rígido e
não-movível (reunião, aula, voo)" — exatamente o que mora num Google
Calendar. Achados principais: (1) não existe camada de backend própria — o
agente de chat (app e bot do Telegram) escreve direto em `events` com a
service-role key, então o gatilho de push só podia viver num **trigger de
Postgres**, nunca na camada de API do frontend, que o agente ignora
completamente; (2) `trg_moment_scheduled` já descarta eventos sem
`task_id`/`project_id` — confirmado por leitura — então importar em massa não
cria `moments` nem alimenta o oversight-agent; (3) a API incremental do
Google (`syncToken`) é incompatível com `timeMin`/`timeMax`/
`privateExtendedProperty` no mesmo request — a janela de 90 dias só pode ser
aplicada do lado do Khaos, e um `410 fullSyncRequired` exige refazer o full
sync **sem apagar** os eventos que já existem localmente (ao contrário do
exemplo oficial do Google), já que a tabela `events` também guarda dados
que não vêm do Google; (4) não há Supabase Auth (`[auth] enabled = false`),
então o OAuth do Google teve que ser implementado à mão, com uma pegadinha
operacional real: enquanto a tela de consentimento ficar em "Testing", o
refresh token expira em 7 dias — é preciso publicá-la ("In Production").

**Implementado.**

- **Migrations** —
  `supabase/migrations/20261013000000_google_calendar_sync.sql` adiciona
  `google_event_id`/`google_calendar_id`/`google_etag`/`google_synced_at`/
  `sync_dirty` em `events`, um índice único parcial em
  `(google_calendar_id, google_event_id)` (impede importar o mesmo evento
  duas vezes) e o trigger `trg_google_sync_dirty`: marca `sync_dirty` só
  quando a linha é (ou acabou de deixar de ser) `fixed` **e** uma coluna
  observável mudou (`name`/`duration`/`deleted_at`/`event_type`) — as
  colunas que a própria sincronização escreve ficam de fora do que o trigger
  observa, para uma escrita de sync não se remarcar sozinha como suja.
  `20261013010000_google_calendar_account.sql` cria `google_calendar_account`
  (singleton, refresh/access token, `sync_token`, RLS sem policy — só
  service-role lê) e `google_calendar_sync_log` (trace append-only, podado a
  cada 30 dias), mais a RPC `google_calendar_status()` (SECURITY DEFINER,
  projeta só `connected`/`calendar_id`/`last_sync_at`/`last_error`, nunca os
  tokens).
- **Edge Functions** — `supabase/functions/google-calendar-oauth` (fluxo
  OAuth manual, uma vez: `?start=<secret>` redireciona para o consentimento,
  `?code=&state=` troca pelo refresh token; `state` assinado por HMAC para
  não aceitar um replay). `supabase/functions/google-calendar-sync` (motor
  cron, mesmo padrão `X-Khaos-Cron-Secret` do `telegram-notify`): PUSH antes
  do PULL em cada execução. PUSH lê as linhas `sync_dirty`, insere/atualiza/
  apaga no Google, grava o `extendedProperties.private.khaos_event_id`. PULL
  faz `events.list` com `singleEvents=true` (o Khaos não tem RRULE — um
  evento recorrente do Google vira instâncias separadas), reconcilia por
  `google_event_id`, recupera de um `410` sem apagar eventos locais, e trata
  evento de dia inteiro como `[00:00 local, 00:00 do dia seguinte)`.
  **Conflito: Google sempre vence** (um compromisso fixo é um fato combinado
  com terceiros) — a edição local perdedora é descartada e registrada em
  `google_calendar_sync_log` com `action='conflict'`, nunca silenciosamente.
  Um detalhe de implementação não previsto no plano original e corrigido
  durante a implementação: como o trigger força `sync_dirty=true` sempre que
  `name`/`duration`/`event_type`/`deleted_at` mudam — mesmo quando é o
  próprio PULL escrevendo esses campos —, cada mutação do PULL usa uma
  segunda escrita (só `sync_dirty=false`, sem tocar colunas observadas) para
  realmente limpar a marca, senão a próxima execução reenviaria o dado
  idêntico ao Google e poderia re-notificar os participantes de um "update"
  vazio. Ver o cabeçalho de `google-calendar-sync/index.ts` para o raciocínio
  completo.
- **Frontend** — `database.types.ts` editado à mão (sem `supabase gen
types` neste ambiente — sem instância linkada); `types.ts` herda sozinho.
  `events.ts`/`useEvents.ts` não precisaram de mudança (`select('*')` já
  traz as colunas novas; nenhum patch as sobrescreve). Badge discreto
  (`Link2`) nos blocos do `CalendarView` e no `EventModal` para eventos com
  `google_event_id` — continuam editáveis no Khaos, editar e empurrar de
  volta é o ponto de ser bidirecional. `CalendarPage` ganhou uma faixa de
  status no cabeçalho (`useGoogleCalendarStatus` → RPC
  `google_calendar_status()`): conectado/desconectado, último sync, último
  erro.
- **Documentação** — `docs/01-database.md` (colunas novas, tabelas novas,
  trigger, RPC), `docs/04-setup.md` (projeto Google Cloud, OAuth client,
  escopo, secrets, aviso de publicar a tela de consentimento),
  `docs/05-roadmap.md` (registrado em Concluído),
  `supabase/functions/google-calendar-sync/README.md` novo (setup completo,
  pg_cron, verificação manual).

**Fora de escopo, registrado para não se perder:** botão "Sincronizar agora"
na UI (o browser não tem, e não deve ter, o cron secret — não há Supabase
Auth para gatear uma rota interativa); push notifications do Google (watch
channels) no lugar do poll a cada ~5 min; sincronizar mais de um calendário;
mapear calendário do Google para um `field` do Khaos; e recorrência real
(RRULE) em vez de instâncias importadas.

**Verificação.** Não há suíte de testes neste repo (confirmado:
sem vitest/jest, sem `*.test.ts`, sem script `test` em `package.json`) —
conforme `CLAUDE.md`, nenhuma foi criada. `npm run typecheck`, `npm run
lint` (zero warnings) e `npm run build` limpos. `deno check
--node-modules-dir=auto` limpo nas duas Edge Functions novas (contra o
`import_map.json` do repo). **Não verificado neste sandbox, por exigir uma
instância Supabase linkada e credenciais reais do Google:** aplicar as
migrations (`npm run db:push`), o teste manual do trigger via SQL (inserir/
atualizar um evento `fixed` e confirmar `sync_dirty`), o `npm run db:dump` (
para atualizar `schema.sql`/`_shared/schema.sql.ts` — feito à mão nesta PR
em vez disso, ver nota abaixo), e o teste ponta a ponta contra um calendário
Google real (criar/mover/apagar dos dois lados, dia inteiro, recorrência,
recuperação de `410`, execução concorrente, e a asserção central: um evento
`scheduled` ligado a uma task nunca aparece no Google em várias rodadas de
cron). Recomendo rodar esse roteiro manual depois do merge, antes de
aprovar o item.

**Nota sobre `schema.sql`:** `npm run db:dump` precisa de um projeto Supabase
linkado, que não existe neste ambiente de implementação. `schema.sql` e
`supabase/functions/_shared/schema.sql.ts` foram atualizados à mão para
refletir as duas migrations novas, para o `search_schema` do agente já
reconhecer as colunas/tabelas novas; rodar `npm run db:dump` de verdade após
o merge, contra o projeto real, é o jeito correto de confirmar que a cópia à
mão bate com o schema de fato.

**Nota sobre changelog e versão:** não há `CHANGELOG.md` neste repo — o item
[No changelog — rebuild it from the git history](#no-changelog--rebuild-it-from-the-git-history)
registrou essa dívida em 2026-09-30 e decidiu explicitamente reconstruí-lo
depois, não nesta mudança, então não há arquivo para atualizar aqui. O bump
de versão em `package.json` também não é manual: é automatizado por
`.github/workflows/bump-version.yml` a cada merge em `main` (ver "Release
versioning" em `supabase/functions/telegram-bot/README.md`) — bumpá-lo à mão
nesta PR colidiria com esse workflow. Nenhum dos dois foi tocado aqui por
estarem fora do escopo real deste PR, não por omissão.

**Revisão automatizada do PR #89 (2026-10-13).** Revisão só do diff, sem o
contexto das decisões tomadas durante a implementação.

Corrigido direto no branch do PR (sem mudança de comportamento):

- ~~`[functions.google-calendar-sync]` em `supabase/config.toml` não tinha
  `import_map`~~ — toda função que importa um especificador bare o declara
  (`telegram-bot`/`telegram-notify`/`oversight-agent`), e não existe
  `deno.json` de projeto; sem essa linha o `supabase functions deploy`
  não resolveria `@supabase/supabase-js`. O deploy quebraria, não a
  typecheck local (que resolve via `node_modules`).
- ~~Parsing de `tstzrange` duplicado~~ — `parseRange`/`rangeLiteral` saíram
  de `google-calendar-sync/index.ts` para
  `supabase/functions/_shared/range.ts`, junto com o `parseRangeLower` que
  era uma terceira cópia dentro de `telegram-notify/index.ts`; as duas
  funções agora importam de lá.
- ~~Boilerplate repetido em `google-calendar-sync`~~ — `eventPath()` para a
  URL de um evento do Google (4 ocorrências), `patchEvent()` para o
  `update(...).eq('id', ...)` em `events` (5 ocorrências) e
  `conflictDetail()` para a string de conflito (2 ocorrências).
- ~~`text-xs` na faixa de status do `CalendarPage`~~ → `text-caption`, que é
  o token do design system (165 usos no `src/`, contra 15 de `text-xs`) e o
  que o próprio `EventModal` desta PR usa.

Como a PR #89 **já estava merged** (merge commit `20b59a3`, 2026-10-13
05:17Z, seguido do `chore: release v3.0.1`) quando a revisão rodou, esses
quatro consertos não cabiam mais no branch dela: foram para um PR de
follow-up a partir do `main`. Os achados bloqueantes abaixo estão como
comentários de revisão na #89, ancorados no commit `81ce453`.

Achados **bloqueantes** comentados no PR, para o usuário decidir:

1. **A fila de push não tem claim.** `runPush` lê as linhas `sync_dirty` e só
   limpa a marca depois do round-trip ao Google. Duas execuções sobrepostas
   (o cron é a cada 5 min e o `waitUntil` responde 200 na hora, então
   sobreposição é possível assim que uma rodada passar de 5 min) fazem dois
   `POST` para a mesma linha e deixam um evento órfão no Google; e uma edição
   do usuário que caia entre o `SELECT` e o `update` final é perdida para
   sempre (`sync_dirty` volta a `false`). Opções: lock de execução
   (`pg_try_advisory_lock`), ou claim por linha antes do push.
2. **O full sync é um N+1 sem progresso persistido.** Cada item do `pull` faz
   seu próprio `SELECT` + 2–3 writes, e o `sync_token` só é gravado no fim de
   todas as páginas; com `singleEvents=true` e sem `timeMax`, um calendário
   com recorrências gera milhares de instâncias — se a execução estourar o
   tempo da Edge Function, nada é gravado e o full sync recomeça do zero
   indefinidamente. Opções: batelada por página, progresso resumível, ou
   limitar o full sync com `timeMax`.
3. **Evento de dia inteiro vira evento com hora no round-trip.** O `pull`
   importa dia inteiro como `[00:00, 00:00 do dia seguinte)`; qualquer edição
   local depois disso faz o `push` mandar `start.dateTime`/`end.dateTime`, e
   o Google converte o evento de dia inteiro em evento com hora — para todos
   os participantes. Opções: registrar a all-day-ness numa coluna, inferir
   pelos limites, ou mandar no `PATCH` só os campos que mudaram.
4. **A afirmação de que importar em massa não cria `moments` é falsa.**
   `trg_moment_scheduled` não descarta eventos sem `task_id`/`project_id`:
   cai no ramo `else v_column := 'event_id'` e grava o moment mesmo assim
   (`insert_moment` aceita `'event_id'` na whitelist). Cada evento importado
   gera um `moments` do tipo `scheduled`, e cada mudança de `duration` vinda
   do `pull` gera outro. O `oversight-agent` escapa por acidente (não
   seleciona `event_id`, então `entityRef()` devolve `null` e ele pula a
   linha), mas o raciocínio registrado na investigação acima e a verificação
   manual do README estão errados.
5. **O bump manual de `package.json` para 3.0.0** contradizia a própria nota
   desta PR e o `.github/workflows/bump-version.yml` (que faz `version patch`
   a partir do `main` depois do merge), e deixou o `package-lock.json` em
   2.1.2. Já consumado: o workflow patchou o 3.0.0 manual e o `main` saiu em
   **3.0.1**, pulando a linha 2.x inteira sem nenhuma decisão de major
   registrada (o lockfile se corrigiu sozinho, porque o workflow commita os
   dois). Resta decidir se 3.0.1 é a versão desejada ou se vale um
   `3.0.x`→ correção explícita, e manter o bump fora das PRs.

**Verificação da revisão.** `npm run typecheck`, `npm run lint` (zero
warnings) e `deno check` limpos depois dos quatro consertos acima. Nota: o
`prettier --check` já acusava `google-calendar-sync/index.ts` e
`CalendarPage.tsx` **antes** desta revisão (o script `format` só cobre
`src/**/*`, e o gate de CI é só o eslint), então o estilo dos dois arquivos
foi deixado como estava em vez de reformatar e inflar o diff.

**Extensão (2026-10-25) — ocorrências de rotina agora também sincronizam.**
Decisão do dono (ressalva obrigatória no item "Rotinas devem ser criadas por
cron/assistente...", abaixo): a restrição original a `event_type = 'fixed'`
foi revertida parcialmente. Ocorrências geradas de rotina (`event_type =
'routine'`) agora **empurram** para o Google (`trg_google_sync_dirty`
estendido, `google-calendar-sync`'s `pushOne` trata `fixed`/`routine` como
elegíveis), mas continuam **sem pull de volta como `routine`** — uma edição
do lado do Google numa ocorrência de rotina a promove para `fixed` no próximo
pull, em vez de reescrever silenciosamente a ocorrência do template. O título
deste item ("somente eventos fixed") ficou com essa ressalva implícita em vez
de renomeado, para não quebrar a referência por título; `scheduled` continua
nunca saindo do Khaos. Ver `supabase/migrations/20261025000000_routine_occurrences.sql`
e o cabeçalho de `google-calendar-sync/index.ts`.

---

## Rotinas devem ser criadas por cron/assistente e devem entrar no resumo diário matinal

started 2026-10-24

Pedido do usuário (`user_request`): rotinas devem ser criadas por
cron/assistente e devem entrar no resumo diário matinal — app khaos.

**Investigação.** Requisito (feature, não bug): rotinas eram só templates
mortos. `routines` (name, frequency, preferred_time, estimate, constraints,
active, task_id, field_id) já existia com CRUD completo no app
(RoutinesPage + routinesApi + useRoutines) e o enum `event_types` já tinha
o valor `'routine'` documentado como "ocorrência gerada periodicamente a
partir de um routine template" — mas nada no repositório gerava essas
ocorrências. Varredura confirmada: a única escrita de `event_type: 'routine'`
em todo o código era um mock da página de dev `SigilsPage.tsx`;
`routinesApi.listWithEvents()`, que lê `events` com `event_type='routine'` da
semana, era código morto (nenhum chamador). Por isso `docs/05-roadmap.md`
estava factualmente errado ao listar em "Concluído" — corrigido no mesmo PR
(ver nota datada ali). O lado do resumo matinal (`DIGEST_INSTRUCTION` em
`supabase/functions/telegram-notify/index.ts`) também não mencionava rotina
em nenhuma seção, porque não havia ocorrência nenhuma no banco para
consultar — as duas metades do pedido eram portanto uma só.

**Restrições que moldaram a solução:** sem backend próprio (o agente de chat
escreve direto em `events`/`routines` com tools genéricas, então a geração só
podia viver num lugar que o agente não contorna); `events.duration` exige
início **e** fim (`duration_must_be_bounded`); `trg_moment_scheduled` só
resolve a entidade do moment por `task_id`→`project_id`→descarta, então
gerar em massa não cria `moments`; `trg_google_sync_dirty` só marcava
`sync_dirty` para `fixed` (revisado nesta PR — ver abaixo); `frequency` é
texto livre no banco mas a UI só emite um conjunto fechado de valores
(contrato real); não havia nenhum conceito de "rotina concluída" no banco.

**Ressalvas obrigatórias do dono (Fase 10a) que mudaram o plano original:**

1. **Distribuição, não dia fixo.** `1x_week` não é sempre segunda, `4x_week`
   não é sempre seg-qui (sobrecarregava o mesmo dia toda semana) — mensais
   (`1x_month`/`2x_month`) não são sempre dia 1/15, pela mesma razão.
   `weekday` e `weekend` passaram a existir como frequências próprias (antes
   só existiam como ideia implícita dentro de Nx_week).
2. **Rotina precisa de status de hábito.** Sem isso era impossível registrar
   "fiz 45min na terça, pulei a quarta, 1h20 na quinta, 1h na sexta" de uma
   meta de "1h de academia, 4x/semana" — e pular um dia precisa reagendar
   para outro dia livre da semana, não só ficar perdido.
3. **Ocorrência de rotina DEVE sincronizar com o Google Calendar** — reverte
   a restrição original da integração (ver o item do Google Calendar, que
   ganhou uma nota de extensão na mesma data).

**Implementado.**

- `src/lib/routines/occurrences.ts` — módulo puro, sem import de runtime
  (mesmo padrão de `src/lib/chat/toolsCore.ts`), exporta
  `plannedOccurrences(routines, from, to, timezone, existing?)`.
  Determinístico: mesma entrada, mesma saída (sem `Date.now()` interno).
  Frequências reconhecidas: `daily`, `weekday`, `weekend`, `every_2_days`,
  `1x_week`..`5x_week`, `1x_month`, `2x_month` — qualquer outro texto (a
  coluna ainda admite cron) é **pulado com `console.warn`** nomeando a
  rotina, nunca adivinhado. `every_2_days` resolve por paridade de dia desde
  uma época fixa (estável entre execuções, não escorrega quando uma
  ocorrência é apagada). `Nx_week` escolhe N dias da semana aproximadamente
  equidistantes, deslocados por um hash estável por rotina — duas rotinas
  `1x_week` diferentes não colidem no mesmo dia. Mensais escolhem
  dia-do-mês (1-28, nunca >28) evitando os dias-da-semana mais carregados
  pelas rotinas semanais já ativas — uma aproximação de "quando há mais
  tempo livre" construída só a partir da lista de rotinas (o módulo não tem
  acesso a banco, então não analisa densidade real do calendário/histórico;
  fica registrado como limitação conhecida, não implementada). `preferred_time`
  mapeia para hora local fixa (morning 08:00, afternoon 14:00, evening
  19:00, night 21:30, anytime/null 09:00); fim = início + (`estimate` ?? 30
  ou qualquer valor ≤0) minutos, nunca igual ao início
  (`duration_must_be_bounded`). Uma ocorrência marcada `routine_status:
'skipped'` ganha exatamente uma reposição num dia livre da mesma semana
  ISO (ou da seguinte, se a semana já não tiver dia livre) — `'done'`/
  `'partial'` nunca reagendam.
- **Testes primeiro (TDD)** — `occurrences.test.ts`, 26 casos: as 9
  frequências da UI mais `weekday`/`weekend` numa janela fixa de 14 dias,
  frequência desconhecida gerando zero sem lançar (e emitindo o warn),
  cada `preferred_time`, estimate ausente/zero caindo em 30min, fim sempre
  > início, rotina inativa não gera, duas chamadas da mesma janela dando
  > os mesmos instantes (base da deduplicação), distribuição não-colidente
  > entre múltiplas rotinas `1x_week`/`1x_month`, e o ciclo completo de
  > pular→repor. Runner `vitest` já existia no repo (ver `CLAUDE.md`,
  > configurado pelo trabalho de `changeWatcher.ts`) — não precisou ser
  > montado agora, só usado.
- **Migration** `supabase/migrations/20261025000000_routine_occurrences.sql`
  — `events.routine_status` (`done`/`partial`/`skipped`, CHECK só permite
  não-nulo em `event_type='routine'`); índice único parcial
  `(routine_id, lower(duration))` para idempotência (insert com
  ignore-on-conflict, seguro contra retry/overlap de cron e
  cron+assistente gerando a mesma janela); trigger `trg_routine_deactivated`
  (soft-delete das ocorrências futuras ainda não iniciadas quando
  `active` vira `false` — passado preservado, reativar não ressuscita,
  só volta a gerar a partir de agora); `trg_google_sync_dirty` estendido
  para tratar `fixed`/`routine` como elegíveis (antes só `fixed`).
- **Edge Function** `supabase/functions/routine-events/index.ts` — cron
  (`X-Khaos-Cron-Secret`/`KHAOS_CRON_SECRET`, `verify_jwt` off, mesmo
  contrato de `telegram-notify`/`oversight-agent`/`google-calendar-sync`),
  gera sempre hoje+7 dias, trata `23505` do índice único como "já
  materializado". Agendado 07:45 local (10:45 UTC), 15min antes do digest
  das 08:00 — README com o SQL do `pg_cron`.
- **`google-calendar-sync`** — `pushOne` agora trata `event_type IN
('fixed','routine')` como elegível para push; pull continua escrevendo
  sempre `event_type='fixed'` (uma edição do lado do Google "promove" a
  ocorrência a compromisso fixo, em vez de reescrever o template
  silenciosamente) — ver nota de extensão no item do Google Calendar.
- **Assistente** — `materialize_routines(from?, to?)` e
  `set_routine_status(event_id, status)` em `src/lib/chat/toolsCore.ts`
  (chamam a mesma `plannedOccurrences`; disponíveis automaticamente no app
  e no bot do Telegram, que compartilham `TOOL_DEFINITIONS`); parágrafo
  novo em `prompts.ts` instruindo a nunca inserir ocorrência de rotina à
  mão. `ToolDeps` ganhou `timezone?` (browser passa `getTimezone()`, o
  lado servidor passa sua constante `TIMEZONE`).
- **Digest** — `DIGEST_INSTRUCTION` ganhou a seção "rotinas de hoje":
  ocorrências do dia em ordem de horário, deixando explícito que rotina
  não tem status de tarefa (é agenda, não cobrança), que `routine_status`
  existe separadamente para o hábito, e que o digest continua read-only —
  no máximo uma menção discreta se o padrão recente for de `skipped`,
  nunca uma sugestão de escrita.
- **UI** — `FREQUENCY_OPTIONS` (`src/lib/constants.ts`) ganhou `weekday` e
  `weekend`; `RoutinesPage`/`RoutineCard` já renderizam a partir desse
  array, sem mudança própria. `CalendarPage` já renderiza evento de rotina
  sem alteração (não filtra por `event_type`, `EVENT_TYPE_META.routine` já
  tinha estilo próprio) — nenhuma UI nova foi necessária, como previsto.
- **Documentação** — `docs/05-roadmap.md` (correção datada, não silenciosa),
  este item, `docs/01-database.md`/`docs/02-data-layer.md`/`docs/03-ai.md`
  atualizados, README novo da função.

**Verificação.** `npm run test` (42 testes, incluindo os 26 novos),
`npm run typecheck` e `npm run lint` (zero warnings) limpos. `npm run build`
e `npm run db:dump` **não executados neste sandbox** (sem instância Supabase
linkada) — `schema.sql` e `supabase/functions/_shared/schema.sql.ts` foram
editados manualmente para refletir a migration e regenerados via
`npm run gen:edge-schema`; aplicar a migration de fato (`npm run db:push`),
testar o trigger de desativação e o cron em staging, e confirmar no digest
real da manhã seguinte seguem **não verificados** por falta de acesso a uma
instância linkada.

**Suposições assumidas sem confirmação explícita do dono** (sessão não pode
parar para perguntar — registradas aqui em vez de bloquear):

- A distribuição mensal "pensando em quando há mais tempo livre" foi
  implementada como uma aproximação (evitar os dias-da-semana mais
  carregados por outras rotinas), não como análise real de densidade de
  eventos passados — isso exigiria acesso a banco dentro do módulo puro de
  agendamento, o que contradiria o próprio requisito de pureza/testabilidade
  do plano aprovado (ponto 1). Fica registrado como limitação conhecida
  para uma iteração futura, não como o que foi pedido.
- Reposição de `skipped` implementada só para frequências `Nx_week`
  (habit-style) — `daily`/`weekday`/`weekend`/mensais/`every_2_days` não
  reagendam ao pular, por não terem uma "cota semanal" natural à qual
  repor. Se o dono quiser reposição para outras frequências, é extensão,
  não correção.

**Revisão automatizada (2026-10-25).** Duas mudanças aplicadas direto no
branch, sem alterar comportamento: (1) o trecho "ler rotinas → ler
ocorrências existentes → planejar → inserir" estava duplicado entre
`runOnce()` da Edge Function e o case `materialize_routines` de
`toolsCore.ts` — a janela de lookback, o tratamento do `23505` e o payload
do insert são tão parte de "o que é materializar" quanto o
`plannedOccurrences`, então foram para `src/lib/routines/materialize.ts`,
chamado pelos dois (a função cron passa um `onInsertError` para continuar
contando erros em vez de lançar); (2) as ~45 linhas de aritmética de fuso
em `localMidnight()` da Edge Function foram substituídas por
`localDayStart()`, exportado de `occurrences.ts`, que já fazia exatamente
isso internamente.

Dois achados de correção que a revisão **não** aplicou sozinha ficaram
como comentários `BLOQUEANTE:` no PR #97, para o dono decidir: o
`event_type='fixed'` que o pull do Google escreve numa ocorrência que já
tem `routine_status` viola a CHECK `chk_routine_status_only_on_routine`; e
a chave de de-dup `(routine_id, lower(duration))` ser o instante exato (e
não o dia) faz qualquer replanejamento — mudar `preferred_time`, ou o dia
mensal mudar porque outra rotina entrou/saiu da conta de carga — gerar uma
ocorrência extra em vez de reconhecer a que já existe.

**Revisão automatizada (2026-11-04), três achados `BLOQUEANTE` decididos
pelo dono via Telegram, aplicados neste PR #97:**

1. **Makeup de `skipped` não era idempotente.** `makeupOccurrences`
   escolhia o dia livre buscando em `existing` — que mistura
   ocorrências-base e makeups já inseridos em rodadas anteriores — então um
   makeup já cumprido contava como "dia ocupado" e o cron deslizava para o
   próximo dia livre, inserindo um makeup extra por rodada até a semana
   encher. Corrigido para colocação determinística (opção 1 do comentário
   original): o dia do makeup agora depende só do dia pulado e da grade
   base da rotina (`spreadWeekdays`), nunca de `existing` — mesma entrada,
   mesmo instante sempre, e o índice de dedup cobre a re-inserção de
   graça. Skips na mesma semana são processados em ordem de data e cada um
   reserva seu dia, para não colidirem entre si. Dois testes novos em
   `occurrences.test.ts` fixam isso: idempotência (realimentar o makeup de
   volta em `existing` dá o mesmo instante) e dois skips na mesma semana
   recebendo dias distintos.
2. **Promoção a `fixed` colidia com `chk_routine_status_only_on_routine`.**
   `applyPulledItem` (`google-calendar-sync/index.ts`) trocava
   `event_type` para `'fixed'` sem zerar `routine_status`, e a CHECK
   rejeitava o UPDATE sempre que a ocorrência já tinha um desfecho de
   hábito registrado — a linha ficava `sync_dirty=true` para sempre,
   re-empurrada e falhando a cada ciclo. Corrigido com a opção 1 do
   comentário original: o patch do pull agora inclui
   `routine_status: null`. **Dívida registrada aqui por decisão do dono:**
   isso apaga o registro de "cumprido"/"pulado"/"parcial" daquele dia
   sempre que o usuário edita no Google o evento de uma ocorrência que já
   tinha um `routine_status` marcado — não há hoje nenhum lugar que
   preserve esse histórico antes da promoção.
3. **Chave de dedup por instante, não por dia.** Com `routine` sincronizável
   com o Google, um 412 no PATCH (GOOGLE WINS) ou um pull que mude o
   `duration` de uma ocorrência movia o evento para outro horário do mesmo
   dia — e como `idx_events_routine_dedup` era `(routine_id,
lower(duration))`, o `lower(duration)` da linha movida deixava de
   casar com o que o cron planeja para aquele dia, recriando o slot
   original ao lado do evento movido. Corrigido com a opção 1 do
   comentário original: `idx_events_routine_dedup` foi re-criado como
   `(routine_id, ((lower(duration) - interval '3 hours')::date))` —
   migration `20261104000000_routine_dedup_by_day.sql`, offset fixo
   -03:00 (mesma suposição de `TZ_OFFSET` em `google-calendar-sync`,
   America/Sao_Paulo sem DST desde 2019) — e `existingKeys` em
   `materialize.ts` passou a comparar por dia local (`localDayStart`), não
   por `getTime()` exato. ~~Essa expressão não sobreviveu ao `db:push`
   (ver passada seguinte abaixo).~~

**Segunda passada de revisão automatizada (2026-11-04), decidida pelo dono
via Telegram, aplicada neste mesmo PR #97:**

1. **A migration do item 3 não é `IMMUTABLE`.** `lower(duration) - interval
'3 hours'` ainda é `timestamptz`, e `::date` sobre `timestamptz`
   (`timestamptz_date`) é `STABLE`, não `IMMUTABLE` — depende do
   `TimeZone` da sessão. `create unique index` rejeita isso com `42P17`, a
   migration inteira falha e nenhum dedup por dia chega a existir no
   banco. Corrigido com a opção 1 do comentário original:
   `timezone(interval, timestamptz) -> timestamp` é `IMMUTABLE`, e
   `::date` sobre esse resultado (já um `timestamp` puro) também é —
   `(routine_id, ((lower(duration) AT TIME ZONE INTERVAL '-03:00')::date))`.
   Mesma semântica de dia local a -03:00, sem depender da sessão.
   `schema.sql` e `_shared/schema.sql.ts` (via `npm run gen:edge-schema`)
   atualizados junto.
2. **Promoção a `fixed` no pull desarmava a dedup.** O índice do item 3 é
   parcial (`where event_type = 'routine'`), e a query de `existing` em
   `materialize.ts` filtrava `.eq('event_type','routine')` — então a linha
   que o pull promove para `'fixed'` (mantendo `routine_id`) saía dos
   dois, e o cron a recriava: duas ocorrências no mesmo dia, uma promovida
   e uma nova. Corrigido com a opção 1 do comentário original: tirado
   `event_type = 'routine'` do predicado do índice (chaveando por
   `routine_id, dia local` onde `routine_id is not null and deleted_at is
null`) e tirado o `.eq('event_type','routine')` da query de `existing`.
3. **Janela default de `materialize_routines` divergia da do cron.** O cron
   usa `localMidnight(0)`→`localMidnight(7)`; a tool usava `new Date()`
   (o instante atual)→`+7d`, então uma chamada à tarde perdia as
   ocorrências de hoje (`occ.start < from` descarta tudo antes do
   instante exato) e o 8º dia entrava pela metade. Corrigido reaproveitando
   `localDayStart` nos defaults, igualando cron e tool.
4. **Query de `existing` sem limite superior.** Lia `[from-14d, ∞)` —
   todas as ocorrências de rotina futuras, em toda execução. Inofensivo
   com a janela de +7d do cron, mas `materialize_routines` aceita `to`
   arbitrário, e nenhuma linha `>= to` entra em uso (nem dedup nem
   makeup). Corrigido com `.lt('duration', '[${to},)')`.
5. **`every_2_days` não distribuía por rotina.** A paridade era global
   (`epochDay % 2`), sem o hash por `r.id` que `spreadWeekdays` e
   `pickMonthlyDays` já usam — duas rotinas `every_2_days` caíam sempre
   nos mesmos dias. Corrigido defasando por rotina:
   `(epochDay + hashString(r.id)) % 2 === 0`.
6. **`timezone` da tool vinha do dispositivo, não do dono.** `tools.ts`
   passava `getTimezone()` (dispositivo/navegador) para
   `materialize_routines`, enquanto o cron e o índice de dedup usam o
   offset fixo -03:00 — um fuso diferente materializa/dedupa em dias
   diferentes. Corrigido passando o mesmo fuso fixo
   (`DEFAULT_ROUTINE_TIMEZONE`, extraído para `occurrences.ts`) em vez do
   fuso do dispositivo.

**Terceira passada de revisão automatizada (2026-11-04).** Um achado
aplicado direto no branch, sem mudar comportamento: os imports relativos
novos que o lado Deno passou a atravessar estavam sem a extensão `.ts`
(`toolsCore.ts` → `../routines/materialize` e `../routines/occurrences`,
`materialize.ts` → `./occurrences`). Até esta PR, nenhum módulo de `src/`
alcançado por Edge Function tinha import relativo nenhum — só `import type`
de pacote — e todo cruzamento função→`src` no repo já usa a extensão
explícita (ver `supabase/functions/_shared/khaos.ts`). Deno não adivinha
extensão: `deno check` numa cópia das árvores `supabase/` + `src/lib` fora
do escopo do `package.json` da raiz falha com `TS2307 ... Maybe add a '.ts'
extension` tanto em `routine-events` quanto em `telegram-bot` (que chega lá
via `khaos.ts` → `toolsCore.ts`) — isto é, o risco não era só a função
nova, era também derrubar o bot e o digest no deploy. Dentro do repo o
check passa só porque `package.json`/`node_modules` na raiz colocam esses
arquivos num escopo de resolução Node. Corrigido adicionando as extensões
(o `tsconfig.json` já tem `allowImportingTsExtensions`); `typecheck`,
`lint`, `test` (92) e `build` limpos, e o `deno check` isolado passa com a
correção.

Três achados ficaram como comentários no PR #97, para o dono decidir:
movimento de uma ocorrência entre dias no Google (o dedup por dia só cobre
movimento dentro do mesmo dia — mover de terça para quarta deixa terça
vazia e o cron recria a ocorrência lá, ao lado da que o dono moveu);
edição de `frequency`/`preferred_time` de uma rotina ativa não propaga para
a janela já materializada (só `active: true→false` tem trigger — trocar a
frequência deixa ocorrências órfãs nos dias que saíram da grade, e trocar
`preferred_time` é silenciosamente ignorado por até 7 dias, porque o dedup
por dia reconhece a ocorrência antiga como "já materializada"); e
`parseDurationLowerBound`/`rangeLiteral` em `materialize.ts` duplicando
`parseRangeLower`/`rangeLiteral` de `supabase/functions/_shared/range.ts`
(duplicação consciente e comentada, mas a direção da dependência pode ser
invertida, já que o lado Deno importa de `src/` e não o contrário).

**Correção dos bloqueantes restantes (2026-11-04, a pedido do dono).** Dos
cinco bloqueantes ainda abertos no PR #97, dois já estavam resolvidos no
HEAD (`f86b901`: contrato do makeup restrito a `Nx_week` em
`toolsCore.ts`/`prompts.ts`, e a dedup mensal `hasExistingThisPeriod` em
`occurrences.ts`). Os outros três foram corrigidos aqui:

1. **Movimento entre dias e dedup (opção 1 do review).** Nova coluna
   `events.routine_day` (`date`): o dia local que o **gerador** planejou,
   gravado só por `materialize.ts` e nunca pelo `google-calendar-sync`.
   `idx_events_routine_dedup` passou a ser `(routine_id, routine_day)` (onde
   `routine_day` e `routine_id` não são nulos e `deleted_at is null`, para
   qualquer `event_type`), então arrastar a ocorrência de terça para quarta
   no Google, ou um 412, muda `duration` mas não a chave — terça não é
   recriada e a linha promovida a `fixed` não colide com nada. `existing`
   busca por `duration` **e** por `routine_day` (duas queries mescladas por
   id), para achar a linha mesmo se o Google a levou para fora da janela, e
   âncora o `start` no meio-dia local do `routine_day`. Isso também elimina
   a dependência do offset -03:00 cravado no índice. Migration
   `20261105000000_routine_day_and_edit_propagation.sql` faz o backfill (dia
   em America/Sao_Paulo; linha `routine` ganha o dia se houver colisão com
   uma promovida).
2. **Edição de rotina propaga (opção 1 do review).** `trg_routine_deactivated`
   agora também dispara quando `frequency`, `preferred_time` ou `estimate`
   de uma rotina ativa mudam: soft-delete das ocorrências ainda não
   iniciadas, `event_type='routine'` e sem `routine_status`; a próxima
   materialização regenera a janela com a definição nova (e o push ao
   Google acompanha por `deleted_at`). Linhas já marcadas ou promovidas a
   `fixed` são do dono e ficam.
3. **Digest do Telegram.** "Rotinas de hoje" passa a incluir `event_type =
'fixed'` com `routine_id` não nulo (ocorrência editada no Google).

Testes novos: `materialize.test.ts` (grava `routine_day`; não recria o dia
quando o Google arrastou a linha para outro dia ou para fora da janela;
fallback para a `duration` quando `routine_day` é nulo) e dois blocos em
`occurrences.test.ts` para `localDateString`/`localNoon`. `typecheck`,
`lint` e `test` (59) limpos. **Pendente do dono:** `npm run db:push` aplica
a migration (não rodei contra o banco remoto); o trigger e o backfill não
foram exercitados em Postgres real. O terceiro achado do review
(`parseDurationLowerBound` duplicado) segue como débito consciente.

**Revisão automatizada (2026-11-05).** Duas correções aplicadas direto no
branch, sem alterar comportamento: (1) a janela default de materialização
("hoje até +7 dias, alinhada ao início do dia local") estava reescrita em
quatro lugares — `runOnce()` da Edge Function cron, o case
`materialize_routines`, `rematerializeRoutinesWindow` (caminho do
assistente) e o `rematerialize()` do `useRoutines` — e virou
`defaultWindow()`/`defaultWindowEnd()` em `src/lib/routines/materialize.ts`,
ao lado de `LOOKBACK_DAYS`, com todos os quatro passando a chamá-la (quatro
cópias eram quatro chances de divergir, exatamente o risco que os
comentários do PR apontam); (2) `supabase/functions/_shared/schema.sql.ts`
estava desalinhado de `schema.sql` — não tinha
`trg_routine_name_propagated`, da última migration do PR — então a busca de
schema do assistente no Telegram não via o trigger novo; regenerado com
`npm run gen:edge-schema`.

Achados que a revisão **não** aplicou sozinha ficaram como comentários no
PR #97: `delete_rows` em `routines` pelo assistente (BLOQUEANTE — a FK
`events_routine_id_fkey` não tem `on delete`, então apagar uma rotina que
já materializou ocorrências falha com 23503; a UI foi convertida para
desativar, o caminho do chat não) e a rematerialização do `update_rows`
rodando em todo patch, inclusive nos que os triggers ignoram (Sugestão — o
lado do browser já filtra por `REMATERIALIZE_KEYS`).

**Sete bloqueantes da revisão corrigidos (2026-12-21),** com a `main`
incorporada no branch e a versão em 3.6.0:

- Trocar Field ou Task de uma rotina agora chega às ocorrências futuras
  (`trg_routine_fields_propagated`, migration `20261221120000`, substitui o
  trigger só de nome).
- A busca por `routine_day` vai até o fim do mês de `to`, sem segunda
  ocorrência mensal.
- O assistente não apaga rotina (`delete_rows` recusa e indica
  `active: false`), e a lixeira saiu da RoutinesPage.
- Falha ao rematerializar não vira mais erro de uma escrita já gravada
  (`rematerialize_error` no resultado).
- `from`/`to` sem offset é lido como dia local.
- O digest do Telegram filtra `deleted_at is null`.

Pendente do dono: `npm run db:push` e o deploy das Edge Functions que mudaram
(`telegram-notify`, `telegram-bot`, `routine-events`). O trigger novo não
foi exercitado em Postgres real.

---

## Editar nome da seção: input salva a cada toque e embaralha a digitação

started 2026-11-17

Pedido do usuário: "editar nome da seção é um input que salva a cada toque e
acaba misturando as letras durante a digitação".

**Causa raiz.** O input do nome da seção (`SectionColumn.tsx`) e o do nome
do projeto (`ProjectDetailPage.tsx`) eram totalmente controlados pelo
servidor: `value={section.name}` / `value={project.name}`, com
`onChange` disparando `updateSection.mutate`/`updateProject.mutate` a cada
tecla. Cada mutation faz `invalidateQueries(['sections'])` (ou `['projects']`),
que refaz o fetch e reescreve o `value` do input com o que o servidor
devolveu; como o round-trip é mais lento que a digitação, o React
re-renderiza entre duas teclas com o nome antigo/parcial e o caret salta
para o fim — as letras saem embaralhadas/revertidas. Agravantes: cada tecla
era um `UPDATE` no Postgres, e o trigger `moment_renamed_sections`
(`20261024010000_moments_full_coverage.sql`) grava um moment `renamed` por
tecla (confirmado: o trigger só tem a guarda `old.name is distinct from
new.name`, que bloqueia updates sem mudança real, não updates parciais
tecla-a-tecla — digitar "Planejamento" ainda geraria ~12 moments),
poluindo o feed e o `changeWatcher` do assistente.

**O que mudou.** `useDebouncedField` (antes privado dentro de
`TaskDetailModal.tsx`, usado só no nome/estimate da task) foi promovido a
hook compartilhado, em duas camadas:

- `src/lib/debouncedField.ts` — controller puro `createDebouncedField({ value, commit, delay, onSettled })`,
  sem React: `set`/`flush`/`shouldAccept`/`cancel` (mais `setCommit`, que
  re-aponta o commit para a closure do render atual). O eco do servidor é
  ignorado enquanto há rascunho sujo **ou** commit em voo
  (`shouldAccept()` = `!dirty && inFlight === 0`) e aceito assim que o
  commit liquida; `inFlight` é uma **contagem** de commits abertos (não um
  flag) e só decresce quando a promise do `commit` (`mutateAsync`) resolve,
  rejeita ou o commit lança — nunca por comparar o valor devolvido.
  `onSettled` avisa o consumidor nesse instante.
- `src/hooks/useDebouncedField.ts` — wrapper React fino. Não guarda
  "valor anterior": no render, `if (controller.shouldAccept() && draft !== value) setDraft(value)`
  (setState do próprio componente, protegido por condição; `shouldAccept`
  é consulta pura, então StrictMode/render descartado não deixa nada
  fora de sincronia), de modo que o rascunho sempre converge para o valor
  do servidor quando o campo está limpo. Como ao liquidar `inFlight` chega
  a zero sem nenhuma mudança de props, o hook passa `onSettled` ao
  controller para forçar um re-render (`useReducer` de tick) — é isso que
  faz um erro de gravação (rollback do cache de volta ao nome antigo) ou
  um rename externo de volta ao valor antigo reverterem o input em vez de
  deixá-lo mostrando um nome nunca salvo. Flush automático no unmount;
  `useDebouncedTextField` acrescenta o `bind` (`value`/`onChange`/`onBlur`/`onKeyDown`)
  só para campos de texto.

`TaskDetailModal` passou a importar o hook compartilhado. `SectionColumn` e
o novo `ProjectNameField` (montado com `key={project.id}`, para trocar de
projeto na rota remontar o campo em vez de reaproveitar o controller)
usam rascunho local + `onBlur` para flush + Enter (commit imediato) +
Escape (descarta o rascunho, volta ao nome do servidor); `TasksPage` e
`DashboardPage` montam o `TaskDetailModal` com `key={openTask.id}` pelo
mesmo motivo. `useSectionMutations().update` e `useProjectMutations().update`
(`src/hooks/useHierarchy.ts`, via `optimisticListPatch`) ganharam
`onMutate` otimista (grava o patch no cache antes do round-trip, com
rollback em `onError`) — além de fechar o bug, deixa status/priority/target
da seção e status/priority do projeto instantâneos também.

**Testes.** `src/lib/debouncedField.test.ts` (vitest, `vi.useFakeTimers`,
sem jsdom; o repo não tem `renderHook`/testing-library, então não há teste
do hook em si) cobre: commit só após a janela de silêncio; debounce
reiniciado a cada `set`; `flush` comitando na hora e cancelando o timer;
`flush` sem edição suja não comitando nada; `shouldAccept` verdadeiro com
o campo limpo, falso enquanto sujo ou em voo, e verdadeiro de novo quando o
commit liquida; commit pela última callback registrada (`setCommit`);
`cancel` descartando sem comitar; `onSettled` disparando em resolve, reject,
throw síncrono e commit síncrono; e, com um modelo do corpo de render do
hook, o ciclo digitar → commit → falha → rollback → assentar (o input volta
ao valor do servidor), o rename externo de volta ao valor antigo e dois
commits sobrepostos (ver a nota de revisão abaixo).

**Nota de revisão (2026-12-03).** `inFlight` era um booleano, então um
commit lento aberto enquanto um segundo já havia partido (blur/Enter ou
timer disparando antes do round-trip anterior liquidar) zerava o flag ao
liquidar e declarava o campo limpo com o commit mais novo ainda em voo — o
refetch do commit antigo então reescrevia o input com o nome stale,
reintroduzindo exatamente o snap-back que este item corrige (transitório:
o refetch do commit novo corrigia depois). Virou contagem de commits
abertos, com o decremento clampado em zero porque `cancel()` (Escape) zera
a contagem e os commits abandonados ainda liquidam depois. Coberto pelo
teste novo "holds the echo while an earlier, slower commit settles under a
newer one".

**Limite do Escape (2026-12-03).** Escape só descarta o rascunho ainda não
comitado. Passada a janela de 500 ms (ou depois de Enter/blur) o nome já foi
— ou está sendo — gravado no Postgres, com o moment `renamed`; `cancel()`
apenas repinta o input com o valor atual e zera a contagem, então o nome
"descartado" reaparece quando o refetch chega. Depois do commit, só um novo
rename reverte. Decisão do dono: documentar o limite, sem desfazer real.

**Não verificado nesta sessão:** checagem manual no browser (digitar
rápido um nome de seção/projeto e confirmar visualmente ordem das letras,
um único `UPDATE` e um único moment `renamed`) — esta sessão roda sem
Supabase de desenvolvimento conectado; a lógica foi confirmada por leitura
de código e pelos testes do controller.

Ligado a [Campo de due: digitar o ano reinterpreta a cada dígito](#campo-de-due-digitar-o-ano-reinterpreta-a-cada-dígito) —
mesma família (persistir valor parcial a cada tecla), mas em
`<input type="date">`; aquele item segue com direção própria e fica fora
deste escopo.

---

## Task module — título truncado e unificação do componente

started 2026-11-26

Item de trabalho do usuário: revisar o módulo de task para otimizar a
leitura do título das tarefas, quase sempre truncado, e unificar a aplicação
do componente pelo app inteiro (`user_request`).

**Causa-raiz do truncamento** — cinco fatores no mesmo lugar
(`TaskRow.tsx`): o cluster de badges era `shrink-0` com `flex-wrap`, o que
nunca quebra linha de verdade (a largura usada do container é sempre
`>= max-content`), então o cluster inteiro saía da linha antes do nome
receber qualquer espaço; a troca empilhar/inline usava um breakpoint de
**viewport** (`md:`) enquanto cada instância vive em containers de larguras
completamente diferentes (TaskList largo, SectionColumn estreito, preview do
chat em `max-w-xs`/320px, colunas de Kanban/Priority em `w-64`/256px — o
mesmo descasamento já registrado no item resolvido "375px
name-truncation bug"); nenhum tooltip existia nos lugares que truncavam
(TaskRow, BacklogRow, AddCandidateRow, cards do Kanban/Priority,
InlineEntityPreview, SequenceChip); o nome ficava sempre em uma linha mesmo
onde havia espaço vertical de sobra (cards, pills); e o `StatusBadge`
gastava ~48–55px na frente do nome.

**Fragmentação** — sete renderizadores de nome de tarefa escritos
independentemente (TaskRow, BacklogRow, AddCandidateRow, os cards de
Kanban e Priority — praticamente duplicados —, `TaskPillBody` do Dashboard,
`InlineEntityPreview`/`SequenceChip`), cada um reescolhendo seus próprios
badges, suas próprias classes de truncamento e sem tooltip. Por isso uma
correção feita num lugar não se propagava.

**O que foi feito nesta PR** (refatoração de UI, sem mudança de schema):

- `src/lib/taskBadges.ts` — lógica pura (testada, sem jsdom) que decide
  quais badges um render de tarefa mostra (hoje só a densidade `row`, a
  única com consumidor) e documenta, em `DISCARD_ORDER`, a ordem em que
  eles deveriam ceder espaço ao nome sob pressão de largura: estimate e os
  dois contadores de sequência primeiro, depois scheduled, depois target;
  status/priority/due até o fim. O modelo de largura em JS que escolhia o
  corte (`pickBadgesForWidth`) foi removido no commit 72a26e4: ninguém o
  chamava, porque o descarte real é CSS (ver abaixo) — `DISCARD_ORDER`
  ficou como documentação dessa ordem, não como código que roda. Também
  carrega `isCancelledName` (decisão de line-through).
- `src/components/tasks/TaskName.tsx` — único renderizador de nome de
  tarefa do app: sempre `title={name}` (tooltip), `lines={1|2}`
  (truncate vs. line-clamp-2), line-through para `cancelled`.
- `src/components/tasks/TaskRowBadges.tsx` + `TaskRow.tsx` — mapeia
  `taskBadges.ts` para os badges reais; `TaskRow` passa a ser
  `@container` com `@md:flex-row` (Tailwind v4 container queries nativas,
  nenhuma dependência nova) em vez do breakpoint de viewport antigo, e o
  cluster de badges vira `min-w-0 shrink` com um piso `min-w-[20ch]` no
  bloco do nome — o déficit de largura agora sai dos badges, não do nome.
  O descarte real é feito via classes de container-query literais em
  `taskRowBadgeVisibility.ts` (Tailwind precisa ver a classe como texto no
  código-fonte para incluir no build; não dá pra gerar o breakpoint a
  partir de um número calculado em JS). Na forma em que o PR está, só o
  `estimate` se esconde — entre `@md` e `@lg` —; os demais badges
  renderizam em qualquer largura, e abaixo de `@md` o cluster usa
  `flex-wrap` porque a linha empilha e não há disputa com o nome.
- `src/components/tasks/TaskCard.tsx` — unifica os cards de `KanbanBoard`
  e `PriorityBoard` (`secondary: 'status' | 'priority'` cobre a única
  diferença real), usando `TaskName lines={2}`.
- `EntityChip.tsx`/`InlineEntityPreview.tsx` (chat) — removido o
  `max-w-xs` do botão (devolve ~90px ao nome, o lugar onde o truncamento
  era pior) e troca o rótulo textual "task"/"project" pelos mesmos ícones
  do nav (`ListTodo`/`FolderKanban`).
- `BacklogRow`, `AddCandidateRow`, `TaskPillBody` (Dashboard) e
  `SequenceChip` (TaskDetailModal) passaram a usar `TaskName` — ganham
  tooltip de graça e perdem a regra de truncamento divergente própria. O
  input de nome editável no header do modal **não** foi trocado — é um
  campo de edição, não um render truncado, e já está em largura total.
- `SigilsPage.tsx` — escada de larguras do `TaskRow` (256/320/390/480/
  560/780px, as larguras reais dos containers do app) sobre o task "full"
  de stress, mais swatches das formas unificadas (`TaskCard`, a pill do
  Dashboard via `TaskPillBody` — exportado de `DashboardPage`; o shell da
  pill (`pillClassName`) segue privado, então o swatch reescreve essas
  classes à mão —, o chip inline do chat).

**Testes**: `src/lib/taskBadges.test.ts` (TDD — escrito antes da
implementação), cobrindo hoje: nenhum badge para campos nulos/zero; ordem
canônica de badges presentes; contagem nos badges de sequência;
`cancelled` produz line-through. Os testes do modelo de largura (ordem de
descarte sob largura decrescente, piso do nome) saíram junto com
`pickBadgesForWidth` no commit 72a26e4. `taskRowBadgeVisibility.test.ts`
fixa que `priority`/`due` não têm classe condicional. Sem teste de DOM (o
repo não tem jsdom/@testing-library, e CLAUDE.md pede para não inventar
onde não havia). `npm run typecheck`, `npm run lint` (zero warnings),
`npm run test` (suíte completa, 27 testes) e `npm run build` passam.
**Não verificado interativamente num browser** — esta sessão correu em background sem
acesso de clique; a verificação manual nos 390/768/1440px e na escada do
Sigils listada no plano original fica pendente para quem revisar o PR (o
app roda limpo no `vite dev`, sem erro de console na carga inicial do
HTML).

**Decisões deliberadamente não resolvidas aqui** (do item
[Components — entity chips](#components--entity-chips)): normalização de
altura dos chips, e o primitivo `Chip` compartilhado. Também não criada
uma variante icon-only do `StatusBadge` (ponto 9 do plano original — é
mudança de design system própria, encosta na decisão de altura acima).

**Revisão da PR #104 — três achados, decididos pelo dono no Telegram**:

- `taskRowBadgeVisibility.ts` — o comentário do bloco citava `@lg` como
  64rem; na escala de container do Tailwind v4, `@lg` é 32rem (64rem é
  `@5xl`). Comportamento mantido (já era o correto: o estimate só some
  entre 448px e 512px de largura do container, não no desktop padrão);
  o comentário agora registra essa faixa em pixels para não reincidir no
  mesmo erro de escala.
- `TaskRowBadges.tsx` — `TargetBadge`/`ScheduledBadge` ganharam uma prop
  `className` só para receber `hideClass`, que para eles é sempre string
  vazia (`HIDE_UNTIL_CONTAINER` só tem entrada pra `estimate`). Mantidas
  as props `className` nos dois badges compartilhados como API deliberada
  (são componentes de UI genéricos, e a prop é padrão no resto do repo),
  mas paramos de passar `hideClass` pra eles; a leitura do mapa moveu pro
  `case 'estimate'`.
- `EntityChip.tsx` — o `max-w-xs` também saiu do ramo de evento
  (`InlineEventPreview`), que a PR não precisava tocar. Mantido assim de
  propósito: o chip de evento no chat passa a ser full-width igual aos
  chips de task/project, em vez de ficar fixo em 20rem — os três tipos de
  chip ficam coerentes. Normalização de altura/chip-primitivo continua
  fora do escopo (ver decisão acima).

Pendente: o usuário dizer **"approved"**.

**Revisão da PR #104 — quarta passada, decidida pelo dono no Telegram**:

- `TaskCard.tsx` — decisão revertida: `TaskName lines={2}` (`line-clamp-2`)
  ia na direção contrária ao objetivo do item. Antes do PR o nome no card
  (Kanban/Priority) não truncava nunca (`<p>` sem clamp); o PR introduziu
  um clamp de 2 linhas onde não havia truncamento algum, numa superfície em
  que vertical é o eixo barato (as colunas já rolam). `TaskName` ganhou um
  terceiro modo, `lines={0}` (só `min-w-0 flex-1`, sem `truncate` nem
  `line-clamp`), e `TaskCard` passou a usá-lo — nome do card volta a
  quebrar em quantas linhas precisar, mantendo o `title` que `TaskName` já
  dá de graça.
- `TaskRowBadges.tsx` — o `estimateMinutes as number` saiu: `estimate`
  agora usa o campo `count` do `BadgeDescriptor` (o mesmo mecanismo que
  `seqBefore`/`seqAfter` já usavam), carregado em `buildDescriptor`
  (`taskBadges.ts`) só quando `estimateMinutes` é truthy. O renderizador
  lê `badge.count` em vez de reler a prop bruta — o compilador volta a
  vigiar o acoplamento entre "o descritor existe" e "o valor não é null".
- `BacklogList.tsx`/`InlineEntityPreview.tsx`/`TaskPillBody` (Dashboard) —
  **não tocados nesta PR.** `presentBadges`/`TaskRowBadges` só têm um
  consumidor real (`TaskRow`); os outros quatro renderizadores continuam
  montando seu próprio cluster de badges à mão, com ordem e `shrink-0
flex-wrap` próprios — exatamente o cluster que disputa largura com o
  nome, a parte que de fato causava truncamento. Decisão do dono: manter
  esta PR restrita ao `TaskName`, e abrir
  [Unificar o cluster de badges, não só o nome](#unificar-o-cluster-de-badges-não-só-o-nome)
  como item próprio para migrar os quatro renderizadores — a essa migração
  pertence também a resposta a por que `Density` hoje só tem `'row'` e por
  que `presentBadges` tem um único chamador: não é abstração especulativa,
  é um primeiro passo que ainda não foi completado.

Pendente: o usuário dizer **"approved"**.

---

## Unificar o cluster de badges, não só o nome

started 2026-12-04

Aberto na quarta passada de revisão da PR #104
([Task module — título truncado e unificação do componente](#task-module--título-truncado-e-unificação-do-componente)):
aquela PR unificou só o **nome** da tarefa (`TaskName`, aplicado em cinco
renderizadores), deixando o **cluster de badges** — `PriorityBadge` +
`TargetBadge` + `DueBadge` + `ProjectChip`/`StatusBadge`, que é a parte que
de fato disputa largura com o nome e causa o truncamento — com quatro
implementações independentes, cada uma com sua própria ordem e seu próprio
`shrink-0 flex-wrap`:

- `BacklogRow` e `AddCandidateRow` (`src/components/tasks/BacklogList.tsx`).
- `InlineEntityPreview` (`src/components/assistant/InlineEntityPreview.tsx`)
  — `StatusBadge`/`PriorityBadge`/`DueBadge` soltos.
- `TaskPillBody` (`src/pages/DashboardPage.tsx`).

Só `TaskRow` usa o dono real da decisão (`presentBadges` em
`src/lib/taskBadges.ts` + `TaskRowBadges.tsx`) — por isso `presentBadges`
tem hoje um único chamador e o eixo `Density` (que só tem `'row'`) parece
inerte. Isso não é sinal de excesso de abstração: é sinal de que a
migração parou na primeira linha. Se os outros quatro renderizadores
migrarem para `taskBadges.ts`, `Density` ganha um segundo valor real (ex.
`'pill'`/`'preview'`) e `presentBadges` ganha chamadores de verdade; se a
decisão for não migrar, a conclusão correta é a oposta — simplificar
`taskBadges.ts` de volta a uma função sem o conceito de densidade. São
saídas opostas para o mesmo sintoma, por isso o item pede decidir as duas
juntas (migrar vs. simplificar), não uma por vez.

Pendente: escolher migrar os quatro renderizadores para `taskBadges.ts`/
`TaskRowBadges`-like, ou simplificar `taskBadges.ts` se a densidade `row`
for a única que algum dia existirá.

---

## Página de projeto — badges de status/prioridade e redirect ao concluir

started 2026-12-01

Pedido do usuário: aplicar ao cabeçalho do projeto a mesma linguagem visual
de badge/picker já usada em tarefa e seção, e redirecionar o usuário para a
lista de projetos quando um projeto é concluído.

Investigação: o app já tinha essa linguagem consolidada em
`components/common/ui.tsx` (`StatusBadge`/`StatusPicker`,
`PriorityBadge`/`PriorityPicker`, `DueBadge`/`DueEditor`, `FieldBadge`,
`TargetBadge`/`TargetEditor`) e já a usava em `TaskDetailModal` e
`SectionColumn`. O único lugar fora do padrão era o cabeçalho de
`ProjectDetailPage.tsx`: dois `<Select>` nativos para status/prioridade, um
`<input type="date">` cru para o due, nenhum `FieldBadge`, e um bloco de
Target sempre aberto em vez do botão colapsável usado na seção. Não havia
componente faltando — era só adotar os já existentes.

O que mudou no cabeçalho, em `ProjectDetailPage.tsx`: `StatusPicker` e
`PriorityPicker` no lugar dos `<Select>`; `DueEditor` no lugar do
`<input type="date">` (ganha o pill tintado por overdue, toggle de hora,
convenção 23:59); `FieldBadge size="md"` ao lado do nome, resolvido via
`useFieldsById()` + `project.field_id`, igual ao padrão de
`TaskDetailModal`/`CommandPalette`; e o Target passou a abrir/fechar como em
`SectionColumn` (botão com `TargetBadge` ou ícone `CalendarRange`, painel
abaixo).

Fora do cabeçalho, as passadas de revisão puxaram quatro mudanças
compartilhadas: o toggle de Target virou um componente só, `TargetToggle` em
`components/common/TargetEditor.tsx` (dono do próprio estado aberto/fechado),
adotado tanto aqui quanto em `SectionColumn.tsx`, que perdeu sua cópia do
botão e do painel; o lookup `id -> Field` virou o hook `useFieldsById()` em
`hooks/useHierarchy.ts`; `FieldBadge` ganhou `shrink-0 whitespace-nowrap` em
`ui.tsx`, porque como irmão de um input `flex-1 min-w-0` o pill `md` era
esmagado; e o `TargetToggle` foi registrado na galeria de componentes
(`pages/dev/SigilsPage.tsx`), ao lado de `TargetEditor`/`TargetBadge`.

Concluir o projeto (`status` → `done`) agora redireciona para `/projects`,
via `onSuccess` do `StatusPicker.onChange` — amarrado à interação do
usuário, não a um `useEffect` sobre `project.status`, para que uma mudança
de status vinda do assistente/Telegram/outro dispositivo com a página
aberta não arranque o usuário dela. A checagem (`status === 'done'`) ficou
inline no próprio `onSuccess`, sem módulo/teste dedicado — revisão apontou
que era uma igualdade simples sem ramo, então não justificava a extração.
Também corrigido, para coerência: o botão "Delete project" navegava para
`/tasks` depois de apagar o projeto — agora navega para `/projects`, mesmo
destino do "concluir".

Verificado: `npm run typecheck`, `npm run lint` (zero warnings) e
`npm run test` (suíte completa, sem teste novo — a mudança é de UI e de
navegação). Verificação manual
no browser (trocar cada status, mudar status por outro caminho com a
página aberta, editar due com/sem hora, abrir/fechar Target, largura
mobile) não foi possível nesta sessão por rodar sem acesso a browser — fica
pendente para quem revisar o PR.

Pendente: o usuário dizer **"approved"**.

---

---

## Google Calendar: editar no Khaos apagava o local do evento

started 2026-12-21

Um evento pareado sem `place_id`/`location_text` mandava `location: ''` no PATCH, apagando o local no Google. Os eventos importados antes do #103 estão assim: sem local no Khaos e com `google_location` nulo.

Correção, em duas partes que dependem uma da outra: o `''` só é enviado quando `google_location` não é nulo; e, quando o PATCH omite `location` e a resposta do Google traz um, ele é gravado em `place_id`/`location_text`. A gravação só acontece se o local da linha não mudou durante o push; se mudou, ou se a gravação falhar, `sync_dirty` fica marcado para a próxima rodada. A lógica foi para `supabase/functions/_shared/calendarPush.ts`, com testes.

Limites conhecidos:

- O pull não preenche essas linhas sozinho: o incremental só lista o que mudou no Google, e um full sync pula a linha pelo etag igual. O local aparece na próxima edição de um dos lados.
- Um local já apagado no Google pelo bug não é recuperado por esta correção.
- A fila de push continua sem claim (achado 1 do PR #89): uma edição de nome ou horário feita durante o push ainda pode perder a marca `sync_dirty`.
- Um modal aberto antes de o local ser adotado, e salvo depois, grava o campo vazio por cima.
- Numa linha com `google_location` nulo, escolher um local no Khaos e apagá-lo antes do push faz o local do Google ser adotado em vez de apagado. Apagar de novo, depois do push, funciona.
- Pré-existente: num 412 em que o Google não tem local, o local definido só no Khaos é mantido, mas `sync_dirty` é limpo e ele só sobe na edição seguinte.

Aguardando o owner: revisar e fazer merge, publicar a função, testar contra um evento real e religar o cron (pausado de propósito).

---

## Modal de task — navegação anterior/próxima e header em duas linhas

started 2026-12-17

Pedido do usuário: no `TaskDetailModal`, navegar para a tarefa anterior/
próxima da lista de onde ela foi aberta; ao marcar done/cancelled ou
apagar, ir automaticamente para a próxima; avaliar a viabilidade de ordens
alternativas (lista, sequência, backlog do dia); e reorganizar o header —
título sozinho em uma linha (ele disputava largura com o cluster de
badges), com Today/Backlog/fechar/navegação numa segunda linha.

Investigação: o modal não sabia de que lista veio — cada página o abre
pelo search param `?taskId=` e cada container (`TaskList`, `KanbanBoard`/
`PriorityBoard` por coluna, `BacklogList`, `SectionColumn`, os grupos
Marked/Target/Due do Dashboard) já conhece sua própria ordem exibida, mas
nenhuma delas repassava isso adiante. "Sequência" (`useTaskSequence`) foi
descartada como modo de setas: é um DAG com 0..N vizinhos por tarefa, não
uma lista com "próxima" única — o modal já navega por ela pelos chips de
Previous/Next tasks, que chamam `onOpenTask` diretamente.

Implementado: `onOpenTask(task, nav?)` — `nav` é `{ label, ids }`, a ordem
de origem, anexada no binding do prop por cada container (sem mudar a
assinatura de `TaskRow`/`TaskCard`, que seguem recebendo só `onOpen(task)`).
As páginas (`TasksPage`, `ProjectDetailPage`, `DashboardPage`) guardam esse
`nav` em estado ao lado do `?taskId=` e o repassam ao modal junto de um
novo `onNavigate(taskId)`. Lógica pura isolada em `src/lib/taskNavigation.ts`
(`navPosition`, `advanceAfterSettle`, `dayBacklogOrder`) com testes em
`taskNavigation.test.ts` — ponta/ponta da lista, id ausente, lista de 1,
lista vazia. Sem `nav` (abertura direta por URL, ou o preview do
`QuickAddBar` após criar — que também omite `onNavigate`, escondendo as
setas de propósito), o modal cai para `dayBacklogOrder`: marcadas para
hoje primeiro, depois o resto da fila do backlog.

Avanço automático: `StatusPicker` para `done`/`cancelled` e o botão Delete
calculam o alvo com `advanceAfterSettle` **antes** da mutation (a tarefa
some do cache depois) e navegam para ele no `onSuccess`, ou fecham o modal
se não sobrar nada na lista.

Header em duas linhas: `Modal` (`components/common/ui.tsx`) ganhou um prop
opcional `actions?: ReactNode` — com ele, o header vira título sozinho na
linha 1 (agora `truncate`, sem disputar espaço) e `actions` + o X na linha
2; sem `actions`, nenhum modal existente muda. `TaskDetailModal` passa
Today/Backlog toggles + setas ‹ › + indicador `n/total` em `actions`.

Verificado: `npm run test` (suíte completa, 55 testes incluindo os 15
novos), `npm run typecheck` e `npm run lint` (zero warnings) limpos.
Verificação manual no browser: lista "All tasks" (setas avançam na ordem
da lista, indicador `n/total` correto), Backlog (abrir pelo 1º item mostra
`1/9`, batendo com a fila), header em duas linhas renderizado como
esperado. Criada e apagada uma tarefa descartável
(`ZZNavTestTask temporary`) para testar o avanço automático: com uma lista
de 1 item, marcar Done fechou o modal sozinho (sem alvo para navegar),
exatamente o comportamento esperado; o preview do QuickAddBar confirmado
sem setas (nenhum `onNavigate` repassado ali). Não testado manualmente:
avanço automático dentro de uma lista com mais de um item (a lógica é a
mesma testada em unidade por `advanceAfterSettle`, mas não foi observada
ponta-a-ponta no navegador) e o layout do header em mobile.

Revisão de código no PR #106 (comentários do Telegram, 2026-12-18): o
segmento "hoje" do fallback (`dayBacklogOrder`) tinha duas falhas. (1)
`todayTaskIds` vem de `taskIdsMarkedForDay`, que lê só `moments` e inclui
ids de tarefas já done/cancelled ou apagadas — ao contrário do segmento do
backlog, que já é filtrado por `useBacklogTasks`; isso inflava `n/total`
e podia navegar para uma tarefa morta. (2) a ordem desse segmento era a de
inserção do `Set` (mais recentemente marcada primeiro), que não bate com
nenhuma tela — o Dashboard ordena o grupo Marked por posição no backlog.
Corrigido replicando o padrão do Dashboard: tarefas marcadas para hoje que
estão na fila (`backlogTasks`, já alive+open, ordenadas por rank) primeiro,
depois as marcadas sem rank (`allTasks` filtrado por `OPEN_STATUSES`, que já
exclui apagadas) anexadas ao final. `allTasks` (`useTasks()`) teve sua
declaração movida para antes do `useMemo` do fallback, sem outra mudança de
comportamento. `npm run typecheck`, `lint` e `test` (55 testes) limpos;
sem verificação manual nesta passada (sessão não interativa).

Revisão do PR #106 (2026-12-21): o avanço automático tratava como "viva" só
tarefa aberta, mas a coluna Done/Cancelled do Kanban, a lista filtrada por
"all"/"done"/"cancelled" e as seções de projeto também mostram tarefas
liquidadas — o modal pulava vizinhas visíveis ou fechava. `TaskNav` ganhou
`statuses` (os status que a lista de origem exibe) e `aliveNavIds` decide o
destino por ele, lendo o cache vivo; o fallback sem `nav` segue só-aberto.
Usado um conjunto de status, e não um booleano `openOnly`, para que uma
coluna de status aberto do Kanban não volte a reabrir tarefa já concluída.
Coberto por testes unitários; sem verificação manual no browser.

`main` incorporada no branch (2026-12-21), depois do merge do PR #97:
versão 3.7.0, um MINOR acima da `main` (3.6.0). O PR #103 também usa 3.7.0;
o que entrar depois precisa subir a própria versão.

`main` incorporada de novo (2026-12-22), depois dos PRs #103 (locomoção) e
#107: versão 3.8.0, um MINOR acima da `main` (3.7.1). O campo Place do #103 no
modal convive com a navegação deste PR. Verificado com lint, typecheck, testes
e build; sem verificação manual no browser nesta passada.

Revisão do PR #106 (2026-12-24): as setas ‹ › andavam pela ordem como estava
na abertura e podiam reabrir uma tarefa que já tinha saído da lista, com o
`n/total` defasado. Setas, contador e avanço automático passam a usar o mesmo
conjunto vivo (`aliveNavIds` + `liveNavIds`); a tarefa aberta mantém seu lugar
mesmo liquidada. O filtro olha status e exclusão: sair da lista por outro
motivo (desmarcar de hoje, tirar do backlog) não muda a ordem. Coberto por
testes unitários; sem verificação manual no browser.

Revisão do PR #106 (2026-12-26): aplicado direto no branch (nenhuma mudança
de comportamento) — `aliveNavIds` varria o cache inteiro de tarefas e montava
um `Set` a cada render do modal, que re-renderiza a cada tecla dos drafts
locais (nome, estimativa, item de checklist); agora é `useMemo`, junto do
`navPosition` que depende dele. No mesmo commit, `SectionColumn` deixou de
ter `visibleTasks.map((t) => t.id)` duas vezes: `sectionIds` passou a ser
declarado antes do `rail` e o `buildSequenceRail` o reusa. Typecheck, lint e
testes limpos; sem verificação manual (sessão não interativa).

Achado da mesma passada, **aguardando decisão do dono** (comentado no PR, não
aplicado por mudar comportamento): `StatusPicker` dispara `onChange` também no
chip que já está ativo, então clicar em Done numa tarefa já Done cai no ramo
novo de liquidação e faz o modal pular para outra tarefa (ou fechar) sem nada
ter mudado — alcançável nas listas que exibem tarefa liquidada (seção de
projeto, filtro "all"/"done"/"cancelled", coluna Done do Kanban). Recomendado
guardar o ramo novo com `status !== task.status`.

Pendente: o usuário dizer **"approved"**.

---

## Melhorias no chat

started 2026-11-09

Pedido do usuário, cinco itens sobre o chat: (1) scroll horizontal ao focar
o textarea no mobile; (2) fila de mensagens — o chat hoje recusa/descarta
uma mensagem enquanto processa outra; (3) confirmações devem vir com
botões, no app e no Telegram; (4) estilizar objetos (tasks, seções,
projetos) nas mensagens, com link no Telegram; (5) a mensagem que aparece
no chat quando uma ação é feita fora dele (ex: marcar tarefa `done` no
modal) parece "gibberish".

Investigação completa antes de implementar — causa raiz de cada item:

- ~~(1) Duas causas: o textarea usava o token de 14px (`--text-body`), e
  iOS Safari dá zoom automático em qualquer campo focado com
  `font-size < 16px` — isso *é* o "expande para 100% da tela"; e as bolhas
  de mensagem não quebravam uma string longa sem espaço (UUID, URL),
  estourando a largura do painel independente do foco.~~ Corrigido:
  textarea usa `text-base` (16px) abaixo de `lg:`, bolhas ganham
  `break-words`/`overflow-wrap: anywhere`, scroll container ganha
  `overflow-x-hidden`, e o sheet mobile trocou `88vh` por `88dvh` para o
  teclado virtual não empurrar o layout.
- ~~(2) Impossível por construção: `sendMessage` recusava
  (`if (isSending) return`) e descartava a entrada; bootstrap e o nudge de
  mudança de banco disputavam o mesmo `runWithUserContent` direto.~~
  Corrigido: `src/lib/chat/turnQueue.ts` é uma fila FIFO serial (testada);
  `sendMessage` sempre aceita agora e mostra a mensagem como bolha "na
  fila" imediatamente; bootstrap e nudge passam pela mesma fila.
- ~~(3) Não existia gate de botões nem no app nem no Telegram — a
  confirmação é conversacional, por texto. Decisão: não ressuscitar o gate
  de confirmação por tool removido no commit `3ccd29f` (contrariaria uma
  decisão já tomada); a confirmação conversacional ganha botões.~~
  Corrigido: token `[[confirm: A | B | C]]` (`entityRefs.ts`); `ChatPanel`
  renderiza botões na última mensagem do assistente; no Telegram,
  `inline_keyboard` + tratamento de `callback_query` (antes ignorado pelo
  webhook).
- ~~(4) `section` não era um tipo de token (só task/project/event); no
  Telegram os tokens eram apagados (`stripTokens`) e o prompt de canal
  proibia emiti-los.~~ Corrigido: `section` é o quarto tipo de token
  (card linka para o projeto pai, já que seção não tem rota própria); no
  Telegram, `renderForTelegram` (`_shared/khaos.ts` +
  `_shared/telegramRender.ts`) resolve cada token com um `SELECT`
  service-role e injeta `<a href>` via a nova env var `KHAOS_APP_URL`
  (`parse_mode: 'HTML'`), apagando o token só quando o id não resolve; sem
  `KHAOS_APP_URL` configurada (ou, no caso de `section`, sem projeto pai)
  degrada para o nome da entidade em texto puro em vez de um link quebrado.
- ~~(5) Bug confirmado: `useChatAgent.ts` apagava o prefixo `[DB Change:
  ...]` com um regex não-guloso ancorado no primeiro `]` — que, com mais
  de um moment no lote, parava no `]` que fecha o `[user]` do primeiro
  moment, deixando o resto (um segundo moment + o `]` real do prefixo)
  como se fosse texto digitado pelo usuário.~~ Corrigido:
  `src/lib/chat/turnPrefix.ts` conta profundidade de colchetes em vez de
  parar no primeiro `]` (testado com o caso exato do bug); o turno passa a
  renderizar como uma linha de atividade estilizada (ícone + frase humana
  + `EntityChip`) em vez de bolha de usuário raspada.

Também: `src/lib/chat/useDbChangeFeed.ts` não suprime mais o buffer
enquanto um turno está em voo (isso **perdia** lotes que se fechassem
durante um turno, em vez de só esperar) — agora que o nudge passa pela
fila, essa corrida não existe mais. Verificado contra `docs/05-roadmap.md`:
nenhuma fase contraria estes itens. Testes: `turnQueue.test.ts`,
`turnPrefix.test.ts` (regressão do bug exato), `entityRefs.test.ts`
(retroativo + token de seção/confirmação, não tinha teste nenhum antes),
`telegramRender.test.ts`. Suíte completa, typecheck, lint e `deno check`
nos arquivos Deno novos/alterados passaram.

Suposições registradas (decidido sem parar para perguntar, por rodar sem
supervisão): labels de botão de confirmação são mandados de volta
verbatim como o próximo turno; o Telegram só apaga o token quando o id não
resolve — sem `KHAOS_APP_URL` configurada (ou sem projeto pai, no caso de
`section`) ele degrada para o nome da entidade em texto puro, nunca um
link quebrado; `KHAOS_APP_URL` é nova env var, default ausente (sem
links) — deploys existentes degradam em vez de quebrar.

Revisão do PR #100 aplicou três correções direto no branch: as opções de
fallback do `(reply by typing: ...)` passavam sem escape num envio com
`parse_mode: HTML` (um `<` ou `&` no label faria o Telegram recusar a
mensagem inteira); `messagesRef` em `useChatAgent.ts` passou a ser
atualizado à mão, porque a fila começa o turno seguinte no microtask após
o anterior e um turno que falhe antes do primeiro `await` deixaria o
próximo mandar/persistir um histórico sem ele; e o trio
`renderForTelegram` + `sendMessage({html, inlineKeyboard})`, repetido em
três call sites, virou `sendRenderedMessage` em `_shared/khaos.ts`.
Dois achados ficaram para o dono decidir, comentados no PR: a supressão
removida em `useDbChangeFeed.ts` (o payload Realtime do INSERT traz
`authored_by = 'user'`, porque `stampAssistantMoments` corrige isso num
UPDATE posterior — então o filtro por `authored_by` sozinho não barra as
escritas do próprio assistente) e a rigidez de `parseDbChangeItems` (um
valor com `)` ou `;`, comum em `created`/`renamed`, não casa o regex e a
linha de atividade desaparece).

Segunda revisão do PR #100 (2026-11-10) — dois reparos aplicados direto no
branch. (a) `telegramChunk.ts` ganhou `repairHtmlCut`: a truncagem em
`HTML_TRUNCATE_CHARS` (3900) só evitava cortar *dentro* de uma tag, mas um
corte no meio do rótulo de um link (`<a href="…">Nome bem compri`) não está
"dentro de tag" nenhuma e deixa a tag aberta — o Telegram responde 400
("can't parse entities"), `tg()` só loga, e a resposta inteira desaparece em
vez de chegar encurtada. `repairHtmlCut` descarta uma tag/entidade pela
metade no fim do corte e fecha o `<a>` cujo `</a>` ficou do outro lado; só
`<a>` é tratado porque é o único elemento que `renderTelegramMessage` emite.
O loop de chunk não usa o reparo de propósito: uma resposta HTML já vem
truncada abaixo do limite, logo é sempre um chunk só, e fechar o `<a>` num
chunk deixaria o seguinte começando com `</a>` órfão. (b) O `onDone` do
turno de bootstrap e o do nudge de DB change, idênticos palavra por palavra,
viraram `markUnseenIfAssistantSpoke` em `useChatAgent.ts` — e o comentário
da chamada de `useDbChangeFeed` que ainda dizia que `isSending` serve de
supressão foi corrigido (a supressão saiu; o filtro agora é `authored_by`,
estampado por `insert_moment` a partir do header `x-khaos-author`).

Achados dessa passada que ficaram para o dono decidir (comentados no PR):
`confirmedMessageIds` em `ChatPanel.tsx` sobrevive ao `clearHistory` e os
ids de mensagem são posicionais (`model-1`), então um `[[confirm: …]]` que
caia no mesmo índice depois de limpar o chat nasce com os botões mortos; e
a linha de atividade mostra UUID cru para moments de `routine` (e para
`unknown`), porque `EntityChip` não tem variante de routine — exatamente o
"gibberish" do item 5, num canto estreito. Notadas como sugestão: as frases
novas da linha de atividade e o "Na fila…" estão em português num painel
cujo resto é inglês (e o `default` de `describeMoment` devolve o enum cru,
misturando os dois na mesma lista), e vários `[[confirm: …]]` numa resposta
só rendem teclado para o último no Telegram, enquanto o app renderiza todos.

Terceira revisão do PR #100 (2026-12-18) — um achado bloqueante aplicado
direto no branch. `momentFeed.ts` selecionava `event_id` na query de poll de
fallback, mas `public.moments` nunca teve essa coluna (só
`project_id`/`section_id`/`task_id`/`routine_id`, `chk_single_entity`
confere) — o commit anterior (`a2d3567`) partiu da premissa errada de que
`trg_moment_scheduled` grava `moments.event_id`; na verdade esse trigger usa
`event_id` só como nome de coluna alvo dentro de `insert_moment` para um
evento "solto" (sem `task_id`/`project_id`), que `moments` não tem — bug de
banco pré-existente, fora do escopo desta correção. O efeito concreto: o
PostgREST respondia 400 (`column moments.event_id does not exist`) e
`momentFeed.ts` engolia o erro em silêncio, deixando o poll de fallback
(usado quando Realtime não está habilitado/alcançável) permanentemente mudo
— sem nada no console. Decisão do dono: reverter o plumbing de `event_id`
nesta PR (`MOMENT_COLUMNS`, `MomentRow.event_id`, `ENTITY_TABLES`/
`entityTableFor`/`entityIdFor` em `entityNameLookup.ts`, as duas cadeias em
`formatDbChangePrefix`), voltando ao estado pré-`a2d3567` nessa parte; o
braço `event` de `ActivityLine`/`EntityChip` continua servindo aos tokens
`[[event:uuid]]` emitidos pelo modelo, que são um mecanismo à parte.
Verificado contra o schema (`schema.sql`): confirma a ausência da coluna.
Typecheck, lint e suíte completa (102 testes) passaram.

Quarta revisão do PR #100 (2026-12-21) — um reparo de reuso aplicado direto
no branch. A precedência "de qual entidade este moment fala" (task →
section → project → routine, e "nenhuma" quando as quatro FKs são nulas)
estava escrita duas vezes: nas duas cadeias ternárias de
`formatDbChangePrefix` (`changeWatcher.ts`) e no par
`entityTableFor`/`entityIdFor` (`entityNameLookup.ts`). As duas precisam
concordar — uma divergência nomearia uma entidade na linha de atividade e
buscaria o nome na tabela de outra. Virou `momentEntityRef()` em
`changeWatcher.ts`, com um mapa `TABLE_BY_KIND` em `entityNameLookup.ts`
para a tradução kind → tabela; `entityTableFor` continua exportado e
testado, só delega agora. Sem mudança de comportamento: typecheck, lint e a
suíte inteira (345 testes) passaram.

Dois achados dessa passada ficaram comentados no PR. (a) O turno de nudge de
mudança de banco é o único produtor de turno que não carrega
`[Temporal Context: ...]` — `onNudge` manda só o `[DB Change: ...]`, então o
modelo reage a "ficou atrasada / vence hoje" com a hora do último turno
anterior, que pode ser de horas atrás; a correção não é mecânica porque
prefixar o tempo faria `classifyTurnPrefix` classificar o turno como
`temporal-context` em vez de `db-change` e a linha de atividade viraria
bolha vazia. (b) Nota de auditoria: o gate de CI
(`.github/workflows/lint.yml`) roda `npm run lint` e `npm run typecheck`,
mas **não** `npm run test` — este PR traz cinco arquivos de teste novos
(`turnQueue`, `turnPrefix`, `entityRefs`, `telegramChunk`,
`telegramRender`) cujas regressões nada barraria no merge.

Verificado nesta passada (não virou achado): o header `x-khaos-author` que
`tools.ts` passou a mandar do browser **passa** no preflight CORS do projeto
— `OPTIONS /rest/v1/moments` responde
`access-control-allow-headers: apikey,authorization,content-type,x-khaos-author`,
então a estampagem de `authored_by` pelo `insert_moment()` funciona a partir
do app, não só do edge.

Dois bloqueantes já decididos e ainda não aplicados, corrigidos em
2026-12-21. (1) "Clear" agora descarta a fila e as bolhas "Queued…",
ignora o resultado do turno em voo (e o de um `loadHistory` pendente) e
serializa as escritas em `chat_history`, para um save atrasado não
ressuscitar a conversa. Ferramentas que o turno em voo já chamou não são
desfeitas. (2) A linha de atividade ganhou a variante de routine no
`EntityChip`, que leva à lista em `/routines`.

O achado (a) da quarta revisão foi corrigido em 2026-12-21: o turno de nudge
leva `[Temporal Context: ...]` depois do `[DB Change: ...]`, que continua
sendo o primeiro prefixo para a linha de atividade não sumir.

`main` (com o PR #97) incorporada por merge em 2026-12-21. A migration deste
PR passou de `20261110014000` para `20261221130000`, porque o banco já tem
aplicada a `20261221120000` e o `db push` recusaria uma versão anterior. A
versão era 3.7.0.

`main` (3.7.1, com os PRs #103 e #107) incorporada por merge em 2026-12-22. A
migration `20261221130000` continua posterior a todas as da `main`.

A versão prevista é 3.9.0, com a 3.8.0 para o PR #106. Enquanto a `main` estiver
em 3.7.1, o Ḫprj grava 3.8.0 neste branch; o #106 precisa entrar primeiro, e a
versão daqui precisa ser conferida de novo antes do merge.

`main` (3.8.0, com o PR #106) incorporada por merge em 2026-12-26. A versão
deste PR fica em 3.9.0, e a migration `20261221130000` continua sem colisão e
posterior a todas as da `main`. Sem migration aplicada, deploy ou verificação
manual no browser nesta passada.

Bloqueante da revisão, corrigido em 2026-12-26: resposta HTML acima de 3900
caracteres (o digest matinal é o caso provável) era cortada e o resto se
perdia. A truncagem e o `repairHtmlCut` saíram; `splitMessage`
(`telegramChunk.ts`) divide em várias mensagens sem partir tag, entidade,
link ou emoji, e o teclado vai só na última. Um link que sozinho passe de 4096
caracteres sai como o texto do rótulo. Falta deploy das Edge Functions e teste
real no Telegram.

`main` (3.9.0, com o PR #108, paginação por keyset) incorporada por merge em
2026-12-26. A versão deste PR passou a 3.10.0 (gravada pelo Ḫprj). Sem
migration aplicada ou deploy nesta passada.

Pendente: o usuário dizer **"approved"**.

---

## Tarefas somem do app por causa do teto de 1000 linhas do PostgREST

started 2026-12-21

Pedido do usuário (`user_request`): criar tarefa na lista de seção parecia
não retornar nada — a tarefa não aparecia na lista nem recarregando a
página.

**Investigação.** A tarefa era criada no banco normalmente; o que falhava
era a leitura. Confirmado no Supabase (projeto Khaos): as tarefas da seção
"Administrativo" existiam em `public.tasks` com `status = 'todo'`,
`section_id` correto e `deleted_at null`. O trigger
`trg_reopen_section_on_task_add` não bloqueava o insert.

Causa-raiz: `public.tasks` tinha 1060 linhas vivas, e `tasksApi.list()`
(`src/lib/api/hierarchy.ts`) fazia `.select('*').is('deleted_at', null)` sem
`.range()`/`.limit()` e sem `.order()`. O PostgREST aplica `db-max-rows =
1000` por padrão, e a resposta vinha truncada em 1000 linhas — confirmado
por requisição direta à REST API: HTTP 200, header `content-range:
0-999/*`, 1000 linhas no corpo, sem a tarefa nova. Sem `ORDER BY`, a janela
de 1000 segue a ordem física do heap; linhas novas são as mais prováveis de
ficar de fora, o que casa com o sintoma ("parece não retornar nada" mesmo
recarregando). `useTasks()` alimenta ~14 pontos do app, então o efeito não
era só nessa seção: ~60 tarefas ficavam invisíveis no app inteiro.

Duas outras consultas sem paginação já tinham passado ou estavam perto de
passar do teto: `momentsApi.latestTaskStatusChanges()` (1158 linhas em
`moments`, ordenada por `created_at desc`, então tarefas com status antigo
perdiam o fade de "encerrada há muito tempo") e `momentsApi.taskIdsMarkedPast`
(225 linhas, cresce sem limite). `tasksSequenceApi.list()` (286 linhas)
também não tinha paginação, embora ainda longe do teto. Não é regressão de
nenhum PR recente — é um limite estrutural atingido quando a base passou de
1000 tarefas.

**Correção.** Novo helper em `src/lib/api/fetchAll.ts`
(`fetchAllByCursor(makePage, cursorOf)`): lê o conjunto inteiro por
**keyset** — cada página pede as linhas cujo cursor é maior que o da última
lida (`.gt('id', after).order('id').limit(1000)`), em vez de uma janela de
offset (`.range(from, to)`).

A primeira versão deste PR paginava por offset, e a revisão mostrou que isso
reintroduz, numa janela estreita, o mesmo sumiço que o item descreve: o
banco recalcula as posições a cada requisição, então um insert ou um soft
delete que caia entre a leitura da página 0 e a da página 1 desloca todas as
linhas seguintes uma casa, e a linha da fronteira é lida duas vezes ou
pulada. Como `tasks.id` é uuid aleatório e a tabela não tem `created_at`,
não existe ordenação em que a linha nova caia no fim — ou seja, não dava
para contornar o problema só escolhendo outra ordem. O cursor resolve na
raiz porque a fronteira da página é um **valor gravado na linha**: escrita
concorrente no trecho já lido não move nada. Duas tentativas anteriores de
remendar o offset (parar por página curta; depois parar por contagem exata
pedida na primeira página) cada uma trocou um buraco por outro — contagem
fotografada trava quando o conjunto encolhe e perde a fronteira quando ele
cresce. O keyset dispensa a contagem e o teto de páginas como regra de
parada.

O laço encerra numa página **vazia**, não numa página curta: página curta é
ambígua (pode ser fim dos dados ou `db-max-rows` reduzido abaixo de 1000) e,
com cursor, perguntar mais uma vez custa uma requisição pequena e não pode
perder linha nenhuma, enquanto errar o palpite traz de volta exatamente a
truncagem silenciosa que o helper existe para evitar. O preço é uma
requisição vazia ao fim de cada leitura completa. Sobrou um teto de 100
páginas, só como seguro contra backend que nunca devolve página vazia —
nunca como regra de parada.

Aplicado em `tasksApi.list()` (é a correção do bug relatado),
`momentsApi.latestTaskStatusChanges()` e `momentsApi.taskIdsMarkedPast()`.
Nas duas de `moments`, paginar por `id` significa que as linhas não chegam
mais em ordem decrescente de `created_at`, então o atalho "primeira linha
por `task_id` vence" deixou de valer: a escolha da linha mais recente passou
para `latestMomentPerTask()` (`src/lib/moments/latestPerTask.ts`), que
compara instantes e desempata pelo maior `id` — o mesmo critério que o
`.order('created_at', desc).order('id', desc)` dava no servidor, e agora
independente de onde caem as fronteiras das páginas.

`tasksSequenceApi.list()` **não** é paginada: são 287 linhas, bem abaixo do
teto, e a chave primária é o par `(task_previous, task_next)` — não há
coluna única sozinha para servir de cursor, e um cursor composto exigiria
uma string de filtro `.or('task_previous.gt.A,and(task_previous.eq.A,
task_next.gt.B)')` escrita à mão, sem checagem do TypeScript, numa tabela
que nunca chega a ser dividida em duas páginas. Em vez disso ela ganhou
`assertNotTruncated()`: pede `{ count: 'exact' }` junto com as linhas e
lança erro se a resposta vier curta. Assim, se a tabela um dia passar de
1000, o app falha alto em vez de perder arestas de dependência em silêncio
(o que mostraria tarefas como desbloqueadas sem estarem). As demais
consultas já escopadas (por task, seção, projeto, intervalo de datas)
ficaram como estavam.

A pergunta que o dono levantou na revisão — "quando será necessário acessar
todas as mil linhas? não seria melhor dividir em consultas menores?" — é
procedente, e virou item próprio ("Parar de carregar a tabela inteira de
tarefas no cliente"). Os dois não são alternativas: paginar certo é a rede
de segurança que torna qualquer leitura grande *correta*, e dividir é a cura
do *custo*, que torna leitura grande rara. O teto de 1000 vale para toda
consulta, inclusive para uma escopada que um dia devolva 1001 linhas.

Testes: `src/lib/api/fetchAll.test.ts` (vitest, query-builder falso) cobre
conjunto menor que uma página; paginação acima de 1000 com o cursor sendo
passado adiante; múltiplo exato do tamanho de página sem duplicar nem
perder linha; `db-max-rows` reduzido abaixo do tamanho de página agora
lendo tudo (em mais requisições) em vez de truncar; insert atrás do cursor
no meio da leitura sem pular nenhuma linha já enfileirada; erro em página
posterior propagado em vez de resultado parcial; e o teto de páginas
interrompendo um backend sem fim. Mais `assertNotTruncated` nos três casos
(completa, curta, sem contagem) e `src/lib/moments/latestPerTask.test.ts`
para o novo critério de "mais recente por tarefa" (ordem de chegada
embaralhada, empate no mesmo instante, fração de segundo, timestamp
inválido). É lógica pura com ramos e limiar — o caso que o `CLAUDE.md` pede
para cobrir com teste automatizado.

Validado com `npm run typecheck`, `npm run lint` (zero warnings),
`npm run test` (127 testes, suíte inteira) e `npm run build`. Não validado
nesta sessão, por falta de acesso ao app real a partir daqui: abrir o
projeto Staging Academy e confirmar visualmente que a tarefa "teste" e as
demais aparecem na seção "Administrativo", e que uma tarefa nova aparece na
hora ao ser criada — fica para o dono confirmar ao revisar o PR.

Mitigação imediata e sem código, caso o dono queira aplicar antes do PR
subir: aumentar "Max rows" nas API settings do projeto no painel do
Supabase. Resolve na hora, mas só adia o problema — por isso a paginação no
cliente é a correção que fica.

---

## Parar de carregar a tabela inteira de tarefas no cliente

started 2026-12-26

Levantado pelo dono na revisão do PR da paginação ("quando será necessário
acessar todas as mil linhas? não seria melhor dividir em consultas
menores?"). A paginação por keyset deixou a leitura **correta**, mas não
mudou o fato de que o app carrega as 1079 tarefas vivas a cada sessão para
que quase ninguém precise delas.

**Inventário do consumo.** `useTasks()` é usado em 13 arquivos, com 17
pontos que fazem `find`/`filter` sobre a lista:

- **Querem uma linha só** (`tasks.find((t) => t.id === X)`): `EntityChip`,
  `EventModal`, `TaskDetailModal`, `QuickAddBar`, `ActiveTimerWidget` e o
  modal de `TasksPage`. Seis lugares carregando 1079 linhas para usar uma.
- **Querem uma fatia**: `ProjectDetailPage` (tarefas de um projeto),
  `DashboardPage` (as de hoje), `BacklogList`, `CalendarPage`. Dá para
  resolver por consulta escopada — `tasksApi.listBySection` já existe.
- **Querem mesmo tudo**: só `CommandPalette` (busca por nome) e a tela "All
  tasks". E nem esses precisam das mil de uma vez — busca é `ilike` +
  `limit` no servidor, e "All tasks" pode carregar conforme rola.

**Por que o desenho atual não é besteira.** Um cache só (`['tasks']`),
filtrado na memória, é o que torna a navegação instantânea (abrir um projeto
não espera rede) e a atualização otimista simples (mudou uma tarefa,
invalida uma chave e as 13 telas acompanham). Quebrar em consultas por
escopo multiplica a invalidação: mover uma tarefa de seção passa a exigir
saber *quais* caches invalidar, e errar isso produz tela desatualizada — um
bug mais difícil de achar que o de hoje, porque não some nada, só fica
velho. Por isso a divisão é refatoração deliberada, não correção de bug.

**Próximos passos sugeridos**, em ordem de retorno por esforço: (1) um
`useTask(id)` escopado para os seis pontos que querem uma linha só; (2)
consulta escopada por projeto/seção para `ProjectDetailPage`; (3) busca
server-side (`ilike` + `limit 20`) no `CommandPalette`; (4) carregamento
incremental em "All tasks". A leitura completa de `tasksApi.list()` fica
como está enquanto isso — com keyset ela está correta, só é cara.

Relacionado: a sugestão de revisão de trocar
`momentsApi.latestTaskStatusChanges()` por uma view/RPC com `distinct on
(task_id)` cabe no mesmo esforço — hoje são 1189 linhas de `moments` lidas
para derivar no cliente um `max(created_at)` por tarefa que o Postgres
resolve numa linha por tarefa.

---

## Clima: temperatura, chuva e roupa no digest e no calendário

started 2026-11-18

Pedido do usuário: no digest matinal e no calendário, informar quantos
graus está e sugerir horários de saída para evitar chuva, além da melhor
roupa para não passar frio ou calor; para eventos externos, a mesma
indicação na janela específica do evento; no calendário, uma linha ondulada
de fundo indicando temperatura (borda esquerda) e probabilidade de chuva
(borda direita) ao longo do dia vigente, e ícones indicando a previsão dos
outros dias.

**Investigação**: feature nova, greenfield — nenhuma menção a clima no
repo antes desta PR, e nada no roadmap a contrariar. O digest mora em
`supabase/functions/telegram-notify/index.ts` (job `digest`, cron
~08:00), que roda o mesmo agente/tools do app web via
`supabase/functions/_shared/khaos.ts` (que importa `src/lib/chat/*Core.ts`
por caminho relativo — o padrão que esta feature reaproveita para
`src/lib/weather/`). O calendário é `src/components/calendar/
CalendarView.tsx`. Não havia fonte de dados meteorológicos nem lugar para
a localização do usuário (só o timezone, em `localStorage`/env). Verificado
por curl nesta sessão: `api.open-meteo.com/v1/forecast` responde sem API
key, com `access-control-allow-origin: *`, horizonte de 7 dias por hora e
por dia — exatamente o máximo de dias que o calendário mostra.

**Plano aprovado (Fase 10a) — pontos decididos com o dono**:

- Provedor: Open-Meteo, sem chave, chamada direta do browser (sem proxy).
  Alternativa recusada: OpenWeatherMap/WeatherAPI (exigem chave e proxy).
- Camada compartilhada `src/lib/weather/` (fetch/normalização, lógica de
  recomendação, ícone WMO, geometria do ribbon), zero import de
  browser/Deno, no padrão de `src/lib/chat/*Core.ts`.
- Localização: tabela singleton `weather_location` (RLS "allow all", como o
  resto do app), não só env vars — para poder trocar a cidade pela
  interface. Resolução em cascata: tabela → env vars → geocodificar a
  cidade do timezone configurado, persistindo o resultado.
- Picker de cidade no header do `AppShell`, ao lado do `TimezonePicker`.
- Janela "seca" = chuva < 40% e < 0.2mm; faixas de roupa por temperatura
  aparente (frio/ameno/calor) + fator chuva — limiares em constantes
  nomeadas, testados.
- Digest: bloco de clima determinístico (TypeScript, não o modelo) injetado
  antes da instrução do digest — temperatura, mín/máx, janelas secas, roupa,
  e por evento externo de hoje. Fail-open: erro no clima nunca atrasa ou
  derruba o digest.
- Tool `get_weather_forecast` (compartilhada chat do app + bot), e no
  calendário: ícone+mín/máx+chuva no cabeçalho de cada dia dentro do
  horizonte, ribbon de fundo só no dia vigente, chip por evento externo.

**Implementação** (PR aberto em 2026-11-26, branch `worktree-weather-feature`):
`src/lib/weather/{forecast,advice,wmo,ribbon,location,geocode}.ts` com
testes unitários (`*.test.ts`, TDD — limiares nas bordas, série plana,
payload curto, data fora do horizonte); migration `weather_location`;
`src/lib/api/weather.ts` + `src/hooks/useWeatherLocation.ts`;
`WeatherLocationPicker.tsx` no `AppShell`; bloco de clima em
`telegram-notify/index.ts`; tool `get_weather_forecast` em `toolsCore.ts`
(compartilhada); `WeatherRibbon.tsx` + ícones de dia + chip de evento em
`CalendarView.tsx`. Docs atualizados em `01-database.md`/`02-data-layer.md`/
`03-ai.md`/`05-roadmap.md`.

**Passada de revisão (achados decididos pelo dono via Telegram):** a
migration `weather_location` colidia de prefixo com `20261126000000_
travel_places.sql`, já na main (PR #103) — renomeada para
`20261222000000_weather_location.sql`. O PR também trazia uma coluna
`events.location` própria (migration `20261126010000_events_location.sql`,
reescrevendo `trg_google_sync_dirty` a partir de uma versão que a main já
tinha substituído) e um segundo campo de local duplicado no `EventModal`/
`src/lib/api/events.ts`/`google-calendar-sync` — tudo isso foi dropado:
"evento externo" passa a ser `place_id` ou `location_text` não-nulo (os
campos de local que o PR #103 já trouxe para `events`), lidos via join em
`places` no digest e em `ev.place_id || ev.location_text` no
`CalendarView`; nenhum gatilho precisou ser redefinido, porque o da main já
observa local. O branch foi rebaseado sobre a main (PRs #103/#104/#105/#97/
#107) para resolver os conflitos resultantes.

Não verificado nesta sessão (fora do alcance de teste automatizado, por
depender do Supabase remoto/do browser real): a migration rodando contra o
projeto remoto, o SVG do ribbon num navegador real, e o texto do digest
real no Telegram.

**Dois bloqueantes da revisão, corrigidos em 2026-12-26:** o bloco de clima
do digest só lista eventos externos que ainda não começaram (evento de dia
inteiro, gravado a partir de 00:00, também fica de fora); e, quando todas as
janelas secas já passaram, o digest diz que há chuva pelo resto do dia em vez
de não dizer nada. A lógica foi para `src/lib/weather/advice.ts`, com testes.

**Reuso da revisão de 2026-12-26:** o bloco de clima tinha seu próprio
`displayLocation()` (`place.address || place.name || location_text`), que o
comentário declarava igual ao lado de push do `google-calendar-sync` mas não
era — faltava o `filled()` que trata texto só-com-espaço como ausente, então
um endereço em branco sairia impresso no digest em vez de cair para o nome do
lugar. A composição virou `displayLocation()` em
`supabase/functions/_shared/location.ts`, consumida pelo `toGoogleEventBody()`
e pelo digest, com testes das três quedas e do caso em branco.

Pendente: o dono dizer **"approved"**.

---

## Melhorias no chat — pendências da revisão do PR #100

started 2026-12-26

Comentários de revisão do [PR #100](https://github.com/sei-xu/khaos/pull/100)
que estavam sem decisão e ainda valiam no head `15d3b65`. Foram lidas as 63
threads: 44 já estavam corrigidas no código, 2 (prefixo legado
`[Context: ...]`) têm a decisão registrada em comentário no `turnPrefix.ts`, e
17 estavam pendentes. Dessas, as três sobre a ordem de deploy se resolveram
com a migration aplicada; as outras 14 estão agrupadas abaixo. A conferência
foi por leitura de código, sem rodar o app, o bot ou o banco.

O #100 foi mergeado em 2026-12-26, nesse mesmo head, e os arquivos citados
estão na `main`. A migration `20261221130000`, da qual o app e as Edge
Functions novos dependem, está aplicada em produção.

**Bloqueante apontado na revisão, ainda em aberto**

- **Teclado de confirmação do Telegram não expira.** O teclado só sai da
  mensagem tocada; um toque semanas depois, ou depois de já ter respondido por
  texto, vira um turno novo e pode repetir a escrita. O app só habilita os
  botões da última resposta. Recomendação: guardar por chat o `message_id` do
  teclado pendente e removê-lo quando chegar mensagem nova
  ([marcado como bloqueante](https://github.com/sei-xu/khaos/pull/100#discussion_r4795062966),
  [sugestão](https://github.com/sei-xu/khaos/pull/100#discussion_r4836751797)).

**Defeitos**

- **Mensagem enviada antes de o histórico carregar.** `sendMessage` não espera
  o `loadHistory`; o turno roda sem contexto e o save seguinte pode
  sobrescrever o `chat_history` compartilhado só com a troca nova. A janela é
  curta e já existia antes do PR. Recomendação: a fila só drena depois de
  `isLoaded` ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4521604888)).
- **Resposta só com `[[confirm: ...]]` chega como "(no response)".** O texto
  renderizado fica vazio e `sendMessage` usa o fallback genérico acima dos
  botões. Recomendação: `renderTelegramMessage` garantir um texto quando há
  opções ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4795064450)).
- **Turnos concorrentes no Telegram.** A fila cobre só o app; duas mensagens
  seguidas, ou um toque e uma mensagem, rodam dois `runAgent` sobre o mesmo
  histórico e um sobrescreve o outro
  ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4519569461)).
- **Bolha de erro entra no histórico.** `messagesRef` é sincronizado a cada
  render, então "Something went wrong: ..." segue para o próximo turno como
  fala do assistente ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4763081484)).
- **`moments.event_id` não existe (anterior ao PR, a confirmar no banco).**
  Pelo `schema.sql` e pelas migrations, `trg_moment_scheduled` tenta gravar
  essa coluna para evento sem task nem projeto, o que faria o insert do evento
  falhar. O item do Google Calendar neste backlog afirma que o moment é
  gravado, então vale conferir no banco antes de corrigir
  ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4973472491)).

**Testes, prompt e limpeza**

- O CI (`lint.yml`) não roda `npm run test`, e o vitest não exclui
  `.claude/worktrees/` ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r5009494080)).
- O texto do prefixo `[DB Change: ...]` é cortado em 40 caracteres e perde
  `;()[]"`, inclusive para o modelo; quebras de linha passam
  ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4521468541)).
- `backlog_out` chega ao modelo, mas não existe no enum `moment_types` nem é
  explicado no prompt ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4885478911)).
- Duplicações: rotas de deep-link no app e no `telegramRender.ts`
  ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4763078028)), vocabulário de moments no `ChatPanel` e no
  `TaskDetailModal` ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r4837577777)) e moldura do card de
  routine no `EntityChip` ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r5025233180)).
- O braço `event` do `ActivityLine` é inalcançável, e o item "Melhorias no
  chat" diz que ele atende os tokens `[[event:uuid]]`, o que só vale para o
  `EntityChip` ([comentário](https://github.com/sei-xu/khaos/pull/100#discussion_r5040293431)).

---

## Locomoção: local em eventos e tarefas, deslocamento no calendário e check-in

started 2026-11-18

Pedido do usuário (`user_request`): inserir integração com locomoção
(Google Maps?). Eventos externos devem passar a incluir local, e a previsão
de chegada e retorno deve ser calculada e indicada no calendário por uma
linha antes e depois do evento; o evento pode registrar a forma de
transporte ou, se não, o modelo sugere. Considerar também locais de
trabalho. Inserir check-in em locais (inclusive por geolocalização
automática). A partir da localização e deslocamento, sugerir tarefas
externas no caminho. Pensar coisas que outros apps não têm: tempo de folga
antes de chegar, evitar a chuva. Incluir local em tarefas para permitir a
sugestão.

**Investigação.** O app não tinha nenhuma noção de lugar — nenhuma coluna,
campo de formulário ou tool de IA ligada a espaço em todo o repo. "Evento
externo" foi lido como `event_type = 'fixed'` (o único tipo que já sincroniza
com o Google Calendar); o Google Calendar já tem um campo `location` que o
sync atual simplesmente descartava, tanto no push quanto no pull. A faixa de
deslocamento antes/depois do evento reusa o padrão visual já provado pelos
"logged time" rails do `CalendarView` (`computeLogSegments`). A sugestão de
modal de transporte segue o padrão das tools `suggest_*` já existentes
(read-only, ranqueadas, `{basis:'none', n:0}` sem histórico). Check-in
"automático" só pode ser oportunista com o app em primeiro plano — PWA não
tem geolocalização em background confiável (isso pertence à fase "App mobile
nativo" do roadmap, não a este item). Provedor de rota: Google Routes API v2
(`computeRoutes`), com franquia gratuita mensal (10k Essentials / 5k Pro) —
exige conta de billing no Google Cloud mas cabe no gratuito para o volume
esperado; chuva via Open-Meteo (sem chave, fair use não-comercial). Nenhuma
fase do `docs/05-roadmap.md` é contradita — o trabalho se apoia em duas
entradas já previstas lá ("Comparação planejado × realizado" e
"Planejamento assistido").

**Plano aprovado, em 4 fases** (cada uma verificável sozinha):

- Fase A — `places`, `travel_settings`, local (`place_id`/`location_text`/
  `transport_mode`/`arrive_early_minutes`) em `events`, `place_id` em
  `tasks`, e o `location` do Google sincronizado nos dois sentidos para
  eventos `fixed`.
- Fase B — `travel_legs` persistidas, outbox `travel_dirty`, Edge Function
  `travel-estimate` (Google Routes API v2, traffic-aware), fallback
  heurístico (haversine × velocidade média por modal), resolução de
  origem/destino por cadeia, e as faixas de ida/volta no `CalendarView`.
- Fase C — risco de chuva (Open-Meteo) gravado na perna, detecção de
  intervalo impossível entre eventos consecutivos, e as tools
  `suggest_transport_mode`/`suggest_tasks_on_the_way`.
- Fase D — `check_ins` (manual e geolocalização oportunista opt-in), nudge
  de tarefas no caminho ao chegar, e o lembrete "hora de sair" no
  `telegram-notify` substituindo o lead fixo de 10 min para eventos com
  local.

Premissas explícitas (para o dono refutar se discordar): `scheduled`/
`routine` não ganham pernas de deslocamento por padrão, embora a coluna de
local exista nos três tipos; o provedor de rota é o Google Routes API v2 com
a chave numa Edge Function (nunca no navegador, mesmo precedente da
`ANTHROPIC_API_KEY`), com fallback heurístico; e o check-in "automático" é
oportunista, não passivo em background.

### Fase A — places, travel_settings, local em events/tasks, location do Google

Implementada em 2026-11-26. Migração
`20261126000000_travel_places.sql`: enum `transport_modes`
(`walk`/`bike`/`transit`/`drive`/`rideshare`/`remote`); tabela `places`
(`name`, `address`, `lat`/`lng`, `kind` em `home`/`work`/`client`/`other`,
`radius_m` default 150, `google_place_id`, `field_id`/`project_id`
opcionais, `deleted_at`); singleton `travel_settings` (`home_place_id`,
`default_transport_mode`, `default_arrive_early_minutes`,
`rain_probability_threshold`, `geolocation_checkin_opt_in`); colunas
`place_id`/`location_text`/`transport_mode`/`arrive_early_minutes` em
`events`; `place_id` em `tasks`. `trg_google_sync_dirty` passou a observar
`place_id`/`location_text` também, senão uma edição que muda só o local de
um evento `fixed` nunca chegaria a marcar `sync_dirty` e nunca subiria ao
Google. `place_id` e `location_text` são mutuamente exclusivos na linha
(`events_place_id_location_text_exclusive`), e `arrive_early_minutes`/
`default_arrive_early_minutes` ganharam `check (>= 0)`.

Segunda migração, `20261203000000_place_soft_delete_cleanup.sql`: trigger
`trg_place_soft_delete_cleanup` (`after update of deleted_at on places`)
zera `events.place_id`, `tasks.place_id` e `travel_settings.home_place_id`
que apontavam para o lugar recém-apagado. Sem ela o vínculo sobrevivia ao
soft delete sem aparecer em lista nenhuma (`placesApi.list` filtra
`deleted_at is null`), e o push continuaria mandando ao Google o endereço de
um lugar apagado. Como `place_id` é observado por `trg_google_sync_dirty`,
um evento `fixed` que perde o lugar assim é marcado `sync_dirty` e o Google
é atualizado no mesmo ciclo.

`google-calendar-sync` (push e pull) parou de descartar o `location`: no
push, o endereço do `place_id` ganha de tudo, caindo para o **nome** do
lugar (quando o lugar não tem endereço) e só então para `location_text`; sem
nada a dizer, a chave `location` é **omitida** do corpo — mandar `''` num
PATCH apagaria o local que já estava no Google. No pull, tenta casar o
`location` recebido com o endereço **ou o nome** de um `place` cadastrado
(match exato, trim, case-insensitive; endereço tem precedência sobre nome) —
achando, grava `place_id` e zera `location_text`; não achando, grava só
`location_text`. Um `location` ausente (campo não enviado) não mexe em
`place_id`/`location_text` locais, para não desfazer a cada sync um vínculo
feito à mão; um `location: ""` explícito zera os dois. Se a própria consulta
de `places` falhar, o mapa vem `null` e as colunas de local ficam
intocadas, em vez de "nenhum lugar casou" apagar todos os vínculos.

API/hooks novos: `src/lib/api/places.ts` + `usePlaces.ts`,
`src/lib/api/travel.ts` (singleton `travel_settings`) + `useTravelSettings.ts`.
`EventModal` ganhou place/endereço/transporte/folga de chegada;
`TaskDetailModal` e `QuickAddBar` ganharam o seletor de place. Página nova
`/places` (`PlacesPage.tsx`, no nav lateral) para cadastrar lugares e ajustar
os defaults de `travel_settings`. `places`/`travel_settings` entraram em
`ALLOWED_TABLES` (`toolsCore.ts`) para o chat poder ler/escrever via as tools
genéricas.

Verificação: `schema.sql` foi editado à mão (sem acesso de rede a
`db:push`/`db:dump` nesta sessão) e validado aplicando o arquivo inteiro do
zero contra um Postgres 17 descartável via Docker — aplicou sem erro, com
`places`/`travel_settings`/as colunas novas confirmadas por `\d`.
`npm run gen:edge-schema` regenerado a partir do `schema.sql` editado.
`npm run typecheck`, `npm run lint` (zero warnings), `npm run test` e
`npm run build` — todos limpos. A resolução de local virou lógica pura em
`supabase/functions/_shared/location.ts` (`buildPlacesByAddress`,
`locationPatch`, `locationFieldPatch`) justamente para caber na regra de
testes do `CLAUDE.md`: a edge function lê `Deno.env` no escopo do módulo e o
vitest não consegue importá-la, então os ramos que decidem se um `place_id`
feito à mão sobrevive ao sync moram fora dela, com
`_shared/location.test.ts` (12 testes) cobrindo os seis caminhos (`location`
ausente, `location: ""`, mapa `null`, match por endereço, match por nome,
sem match). O resto da fase A é schema/CRUD/UI sem ramos próprios. Não
verificado por não
ter sido possível nesta sessão: `npm run db:push` contra o projeto real
(falta link ao projeto Supabase/credenciais de rede aqui) — a migração e o
`schema.sql` ficam prontos para o dono rodar `db:push`/`db:dump` e confirmar
que batem; e o fluxo real de push/pull do `location` contra um evento do
Google de verdade.

**Passada de revisão (achados do PR #103, decididos pelo dono via
Telegram):** `EventModal.handleSubmit` mandava `arrive_early_minutes` sem
clamp — o `min={0}` do input não bloqueia digitação, o submit não passa
pela validação nativa do form, e o check `events_arrive_early_minutes_non_negative`
do banco rejeitava o write com 400 sem que o modal mostrasse erro nenhum
(fechava só no `onSuccess`): usuário digitava negativo, clicava Save, nada
acontecia visivelmente e o evento inteiro não salvava. Corrigido clampando
no payload (`Math.max(0, Number(...))`), igual ao que `PlacesPage` já faz
para os campos de `travel_settings`. Também: quando `loadPlacesByAddress()`
falhava, a linha pull-criada ficava sem `place_id`/`location_text`
permanentemente — nada reconcilia depois (`location` ausente no pull
seguinte não altera nada, e o Google _tinha_ mandado um `location`), e a
primeira edição de nome/horário desse evento dispara um PATCH que manda
`location: ""` ao Google, apagando o endereço de verdade por causa de uma
falha transitória de uma query anterior. Corrigido abortando `runSync`
inteiro quando `loadPlacesByAddress()` retorna `null` (`if (!placesByAddress) return;`
em `runSync`) — nenhum sync roda com informação parcial de lugar; o custo é
que uma falha transitória nessa query também pausa o sync de nome/horário
até o próximo ciclo.

**Revisão do commit `0cfae8d7` (2 bloqueantes corrigidos):** um valor não
inteiro nos campos de folga de chegada ou limiar de chuva virava uma escrita
rejeitada sem aviso; agora é truncado antes de gravar. Apagar o local no Google
não chegava ao Khaos, porque a API omite o campo vazio; a coluna nova
`events.google_location` (migration `20261221000000`) guarda o último local
visto no Google e permite reconhecer a remoção. Isso substitui o que os
parágrafos acima dizem sobre `location` ausente. A migration precisa de
`db:push` antes do deploy da edge function; o fluxo contra um evento real do
Google segue não verificado.

**Nota (2026-12-26):** autocomplete de endereço (nome + endereço, camada
local sempre ativa + Photon/Google/CEP opcionais) foi entregue
separadamente — ver
[Autocomplete de endereço em places e no local de eventos](#autocomplete-de-endereço-em-places-e-no-local-de-eventos).
Não é a fase B/C/D desta locomoção: só preenche endereço, nome e
coordenadas nos dois campos de endereço que já existiam.

---

## Autocomplete de endereço em places e no local de eventos

started 2026-12-26

Pedido do usuário (`user_request`): autocomplete de endereço em `places` e em
todo campo de endereço exibido, considerando também o **nome** do lugar, não
só o endereço. Mensagem complementar no meio da investigação: considerar
bases de endereço open source e gratuitas também.

**Investigação.** A fase A da Locomoção (PR #103) já deixou `places` com
`name`, `address`, `lat`, `lng` e `google_place_id` — mas nenhum desses três
últimos jamais foi preenchido por código algum; a coluna existia só para um
"future richer lookup" que nunca chegou. Os dois únicos campos de endereço
digitáveis do app eram `<input>` de texto puro sem nenhuma sugestão:
`PlacesPage` ("Address (optional)") e `EventModal` ("Address — exclusive with
Place", `location_text`, mutuamente exclusivo com `place_id` pela constraint
`events_place_id_location_text_exclusive`). Não existia nenhuma integração de
geocoding no repo.

Pesquisa de provedor, dado o pedido por bases abertas e gratuitas: Nominatim
público proíbe autocomplete por política da OSMF — fora de cogitação. Photon
(komoot, dados OSM, AGPL) é feito para isso, sem chave, com endpoint
configurável para apontar para instância própria. Google Places API (New)
tem o melhor resultado de POI/nome no Brasil, e a SKU de autocomplete-por-
sessão é gratuita quando a sessão é fechada com Place Details — session token
disciplinado é o que mantém o custo em zero. BrasilAPI/ViaCEP (keyless) dão
um atalho sem chave para os casos de CEP de 8 dígitos.

**Plano aprovado e implementado nesta mesma entrega:**

1. `src/lib/places/suggest.ts` — `rankLocalPlaceMatches`, lógica pura que
   ranqueia os próprios `places` do usuário por nome **e** endereço
   (normalizando acento/caixa/pontuação), prefixo de nome > prefixo de
   endereço > início de palavra > substring, com desempate alfabético e
   teto de resultados. Zero rede, sempre ativa. 8 testes em
   `suggest.test.ts`.
2. `src/components/common/AddressAutocomplete.tsx` — combobox que substitui
   o `<input>` de endereço: texto livre (nada obriga escolher uma
   sugestão), debounce de 300ms, mínimo de 3 caracteres antes de chamar o
   provedor externo, `AbortController` cancelando a requisição anterior,
   navegação por teclado (setas/Enter/Esc), roles ARIA de combobox/listbox,
   dois grupos ("Seus lugares" / "Endereços") e atribuição OSM quando a
   fonte exige.
3. `supabase/functions/place-autocomplete/` — Edge Function nova
   (`verify_jwt = false`, mesmo precedente do `anthropic-proxy`: checagem do
   anon key dentro da função por causa do preflight CORS), rotas
   `/suggest` e `/details`. Toda a montagem de request/mapeamento de
   resposta de cada provedor vive em `_shared/placeAutocomplete.ts`
   (função pura, testável) — 21 testes cobrindo Photon, Google Places (New)
   com session token, o atalho de CEP via BrasilAPI/ViaCEP, e cada
   provedor com chave ausente ou resposta malformada degradando para lista
   vazia em vez de lançar exceção.
4. Provedor escolhido por `PLACE_AUTOCOMPLETE_PROVIDER` (`photon` por
   padrão, `google` opt-in via `GOOGLE_PLACES_API_KEY`, ou `none`). Sem
   provedor configurado, fora do ar, ou resposta malformada: o dropdown
   segue mostrando só a camada local, sem toast de erro e sem campo
   quebrado.
5. `PlacesPage`: ao escolher uma sugestão, preenche `address`, `lat`, `lng`
   e `google_place_id` (quando a fonte for Google) e sugere o `name` se
   estiver vazio; mostra "Já está nos seus lugares: …" quando o endereço
   escolhido já bate com um place cadastrado. `EventModal`: o campo
   `location_text` ganhou o mesmo combobox, mantendo a exclusividade com
   `place_id` que já existia.

**Fora do escopo desta entrega** (declarado explicitamente, não esquecido):
nenhuma migração nova — `address`/`lat`/`lng`/`google_place_id` já existiam
desde a fase A, e `events` continua sem colunas de coordenada; nenhuma UI de
edição de place já cadastrado (`PlacesPage` continua só cadastro + delete);
nenhum seletor em mapa, pino arrastável ou geocoding reverso por GPS; nada da
fase B/C/D da Locomoção (rotas, ETA, faixas de deslocamento); `QuickAddBar` e
`TaskDetailModal` continuam só com `PlaceSelect`, sem campo de endereço; sem
cache de resultado de provedor em tabela do banco; as tools genéricas do
assistente (`ALLOWED_TABLES`) não ganham autocomplete.

**Revisão local (`/code-review medium`) antes do PR, 2 bloqueantes
corrigidos:** o atalho de CEP rodava incondicionalmente antes de checar o
provedor, então um CEP de 8 dígitos saía para BrasilAPI/ViaCEP mesmo com
`PLACE_AUTOCOMPLETE_PROVIDER=none` — contradizendo o próprio "sem provedor,
só camada local" declarado acima; corrigido adiando a checagem do CEP para
depois de resolver o provedor, pulando-a junto com o resto quando `none`/
`provider_unconfigured`. Escolher uma sugestão do Google dispara um Details
assíncrono antes de reaplicar `onChange`/`onPick`; se o usuário editasse o
campo à mão enquanto esse round-trip estava em voo, a resposta tardia
sobrescrevia o texto já digitado — corrigido com um contador de geração
(`generationRef`) incrementado a cada tecla e no início de cada escolha, que
a resposta tardia confere antes de aplicar. Dois nits também corrigidos: a
tecla Enter indexava `rows[highlighted]` sem levar em conta que a lista pode
encolher entre uma tecla e outra (clamp adicionado); e a dica "já está nos
seus lugares" comparava endereços só com `trim`+`toLowerCase`, diferente do
`normalize` (acento/pontuação) que o ranqueamento já usa — unificado
exportando `normalize` de `suggest.ts`. Terceiro nit corrigido: sugestões do
Google não carregavam atribuição nenhuma na UI, que os termos de uso da
Places API exigem; `mapGoogleAutocompleteResponse` passou a anexar
`'Powered by Google'`.

Verificação: `npm run typecheck`, `npm run lint` (zero warnings),
`npm run test` (188 testes, incluindo os 29 novos) e `npm run build` —
todos limpos nesta sessão, após as correções da revisão acima. Não
verificado por não ter sido possível aqui: checagem manual no navegador
(teclado/foco/degradação com `PLACE_AUTOCOMPLETE_PROVIDER=none`) e deploy
real da edge function — ambos ficam para o dono confirmar.

**2026-12-30:** em produção a busca externa respondia 401: o cliente mandava a
anon key legada e a função só aceita a publishable. ~~Corrigido em
`autocompleteClient.ts`.~~ Falta o dono testar depois do release.

---

## No changelog — rebuild it from the git history

started 2026-09-30

Debt found while applying the Ḫprj methodology to every managed repo: it now
requires each app to produce a changelog entry per merged version, written in
the same PR as the change (`hprj/docs/methodology.md`, "Documentação viva
obrigatória por app"). Khaos has a roadmap (`docs/05-roadmap.md`), this
backlog and a version in `package.json` (`1.0.30` at the time of writing) —
but **no changelog at all**, so it is out of conformity until one exists.

**Decision (user, 2026-09-30):** record it as debt now, and rebuild the
changelog from the history later, not in the same change.

The rebuild looks feasible from the history alone: 31 commits touched
`version` in `package.json` (`chore: release v1.0.1` … `v1.0.30`), out of
~430 commits since 2026-06-22. Plan when picked up:

- Create `docs/history/CHANGELOG.md` (same location the other managed apps
  use — Etto and Ḫprj), one entry per released version, newest first, with
  date, what changed and why, taken from the release commits and the PRs
  between them.
- Versions that predate consistent bumping, or PRs merged without a
  `chore: release` commit, get a one-line summary instead of an invented
  version.
- From then on, every PR that bumps the version adds its entry in the same
  PR. Add that rule to the "Feature backlog tracking" section of `CLAUDE.md`
  when the file is created.

Not started; no code change involved.

**2026-12-29:** `docs/history/CHANGELOG.md` now exists (versioning by CI, below),
with entries from this date on. Rebuilding the older history is still open.

---

## Versionamento pela CI: o PR só pede o release

started 2026-12-29

Regra aprovada pelo dono: o PR não grava versão nem edita o changelog. A descrição
traz o bloco `## Changelog` (com `Release:` para lançar); o job `release`
(`scripts/release.mjs`, `.github/workflows/lint.yml`) escreve a entrada, grava o
commit `release: X.Y.Z` e a tag. Substitui o bump no PR (2026-10-29).

- **Ordem de merge:** o PR do autocomplete de endereço (#110, ainda com bump)
  já entrou (3.12.0). O PR do Ḫprj com a regra nova deve estar implantado antes do
  próximo item do Khaos que o Ḫprj dirigir.
- **A conferir no primeiro release real:** o job nunca rodou no GitHub, nem se a
  Vercel implanta normalmente o commit do `github-actions[bot]`.
- **Os testes do script rodam na CI do `hprj`**, não aqui (a CI do Khaos não roda
  `npm run test`).

---

## Deploy automático de migrações e Edge Functions

Aberto em 2026-12-29. Até aqui o merge só publicava o frontend; `db push` e
deploy de funções eram manuais. O dono decidiu que os dois rodam
automaticamente, sem aprovação, quando há um release tageado, e só quando
necessário.

~~Workflow `supabase-deploy.yml` + `scripts/select-deploy.mjs` (com testes).
A base do diff é a última tag implantada com sucesso, então um run que falha
não faz mudanças se perderem.~~ Na abertura, as migrações locais e as do banco
de produção eram as mesmas (33).

O PR #111 (versionamento pela CI), que cria as tags, entrou em 2026-12-30, e os
PRs #112 (Supabase) e #115 (Vercel) no mesmo dia. O "Deploy to production" da
integração Supabase-GitHub foi desligado.

~~Primeiro release (`v3.12.2`, PR #116, 2026-12-30).~~

- `Supabase deploy`: as oito Edge Functions publicadas, sem migração pendente. O
  login temporário conectou ao banco sem a senha.
- `Vercel deploy`: falhou na primeira vez (`VERCEL_TOKEN` recusado); com o token
  novo, a execução manual publicou a `v3.12.2`.

**Em aberto:**

- o `db push` ainda não aplicou nenhuma migração pelo workflow; a primeira
  migração nova é o teste;
- o dono testar o app publicado (autocomplete de endereço, chat, bot do
  Telegram).

---

## Vercel Analytics — ligar no painel e conferir as visitas

2026-12-29 · instalado no código; falta ligar na Vercel.

`@vercel/analytics` adicionado, com `<Analytics />` em `src/main.tsx`. O import
é `@vercel/analytics/react` (o app é Vite, não Next.js) e o componente fica
fora do `PasswordGate`, então a tela de senha também conta como visita.

Pendente com o usuário: ligar **Web Analytics** no projeto da Vercel (aba
Analytics → Enable) e, depois do deploy, conferir se as visitas aparecem.

As páginas de projeto são enviadas com a URL crua (`/projects/<id>`), sem
agrupamento por rota.

---

## Campo volta ao texto antigo ao salvar em conexão lenta

started 2026-12-30

O título no modal de task voltava ao valor antigo depois de digitado. O
salvamento terminava antes de a lista de tasks ser recarregada, e o campo
copiava o valor velho; numa conexão lenta isso ficava visível e podia ser salvo
por cima.

- ~~Task, projeto, seção e item de checklist mostram o valor novo na hora.~~
- ~~Salvamentos do mesmo registro saem em ordem, e um ainda não enviado é
  descartado quando outro mais novo o substitui. Requisição já enviada não é
  abortada, porque o servidor pode aplicá-la mesmo assim.~~
- ~~O campo de novo item de checklist não apaga mais o que foi digitado enquanto
  o item anterior salvava.~~

**Falta:** o dono testar com a conexão lenta.

---

## Resolved

| title                                                                                                    | started    | resolved   |
| -------------------------------------------------------------------------------------------------------- | ---------- | ---------- |
| [Forge — second critique round](#forge--second-critique-round)                                           | 2026-07-23 | 2026-07-23 |
| [Forge — missing inputs, divider, chevron](#forge--missing-inputs-divider-chevron)                       | 2026-07-23 | 2026-07-23 |
| [The Emblem — icon/logo/wordmark polish](#the-emblem--iconlogowordmark-polish)                           | 2026-07-23 | 2026-07-23 |
| [Sequence rail — sometimes not visible](#sequence-rail--sometimes-not-visible)                           | 2026-08-12 | 2026-08-14 |
| [Unify target pill + input view](#unify-target-pill--input-view)                                         | 2026-09-19 | 2026-09-19 |
| [PWA app icon — Chrome no macOS](#pwa-app-icon--chrome-no-macos)                                         | 2026-09-30 | 2026-09-30 |
| [Cmd + Enter should submit and close the task modal](#cmd--enter-should-submit-and-close-the-task-modal) | 2026-10-12 | 2026-10-12 |

Round 1 (the token layer) is archived separately in
[`backlog-round-1.md`](./backlog-round-1.md).

### Forge — second critique round

2026-07-23 → 2026-07-23 · approved by the user

Field label swatch fixed to match real usage (uppercase / tracking-wide /
semibold). Corrected the wrong "no icon-only add" claim — `IconAddButton`
is genuinely icon-only, swatch added, reasoning rewritten. Corrected the
wrong "only one toggle" claim — `TimeToggle` is also a toggle, just
button-shaped; the claim was narrowed to the switch pattern. Documented
the real `border-t` (sibling-section separator) vs. `border-b`
(fixed-header underline) distinction. `Select` chevron gap reduced
(`pr-8`/`right-3` → `pr-7`/`right-2.5`) after reading as too big live.
Pushed as `a55999e`.

Caught sitting stale in the backlog for several rounds after being fixed
in code — the user asked why it looked frozen. Only the tracking was out
of date; a duplicate leftover row was cleaned up in the same pass.

### Forge — missing inputs, divider, chevron

2026-07-23 → 2026-07-23 · approved by the user

Added swatches for input types Forge didn't show yet (textarea,
date/datetime, number, password, search-with-icon), sourced from where
they actually live (TaskDetailModal, ChatPanel, QuickAddBar,
PasswordGate). Added a Divider section documenting the `border-nyx-700` +
`border-t`/`border-b` idiom used across the app with no dedicated
component. Fixed `Select`'s chevron — the native arrow sat flush against
the border; replaced with `appearance-none` + a real `ChevronDown`.
Pushed as `5911119`.

Same stale-tracking bug as the second critique round: "FRG FRG2 approved"
covered both rounds but only the second was moved. The textarea radius fix flagged in the same
round was confirmed still live in `ForgePage.tsx`.

### The Emblem — icon/logo/wordmark polish

2026-07-23 → 2026-07-23 · approved by the user

Chamber VII built (icon, logo/wordmark, KhaoticText), wired into nav, kept
last in Theurgy per user agreement (`9c091a7`). Follow-up rounds:
`favicon.svg` added (was entirely missing, a real 404); wordmark always
multi-family; password gate rebuilt around the real `KhaosIcon` (was a
hand-rolled duplicate that silently never spun — it referenced a CSS
class that didn't exist); spin speed given a real 3s token; chat renamed
`@KhaosFacitBot`; password wordmark bumped three times chasing "bigger"
(`text-2xl` → `text-4xl` → `text-6xl`) with the icon alongside
(`h-16`/`text-6xl` → `h-20`/`text-7xl`); "Ordo ab chao" moved between the
wordmark and the password field.

**Off-center spin — two real bugs.** First the glyph itself: a font
character's baseline box isn't its visual ink center. A lucide SVG swap
fixed centering but changed the shape, which the user correctly rejected
(same glyph everywhere, always); reverted to "✷" drawn via SVG `<text>`
with `textAnchor="middle"` + `dominantBaseline="central"`. Then the user
caught it genuinely orbiting: timelapse screenshots showed the wrapping
span had no explicit size, so a non-square box rotated around its own
center. Forced to exactly 1em × 1em and re-verified — no drift. Pushed as
`567e3e7`. (This item was later reopened — see _The Emblem_ in Open.)

A compliance sweep checked site-wide before approval: zero rename residue in `src/`,
Emblem swatches re-verified against real usage.

### Sequence rail — sometimes not visible

2026-08-12 → 2026-08-14 · approved by the user · PR `sei-xu/khaos#59`, merged

User reported the git-graph-style sequence rail on task lists sometimes
doesn't show up. A research agent traced the render chain
(`SectionColumn.tsx` → `sequenceGraph.ts`'s `buildSequenceRail` →
`SequenceRail.tsx`) and found six conditions under which it renders
nothing.

- **Real bug, fixed:** infinite sections fade out done/cancelled tasks,
  but their `tasks_sequence` edges kept pointing at the hidden id, so
  `buildSequenceRail` silently dropped both edges around it and broke the
  whole chain (A → B → C lost the line once B faded). Added
  `collapseHiddenEdges` to reroute A → C before layout (`e489149`).
- **UX ambiguity, fixed per the user's spec:** an empty section and a
  still-loading section both rendered as identical nothing. Empty stays
  empty; loading gets a marching-dash placeholder
  (`.sequence-rail-loading`, respects `prefers-reduced-motion`); a query
  error gets a small × marker. New `SequenceRailLoading`/
  `SequenceRailError`, wired via `useTasksSequence()` (`f77bb65`).
- **Left as design calls, not bugs:** a collapsed section hides the rail
  (expected); a task with no in/out edge draws no node inside an
  otherwise-visible chain (cosmetic); an edge whose target falls outside
  the visible order is silently dropped, but that reads as defensive dead
  code given upstream ordering.
- **Fork/merge readability:** `LANE_WIDTH` 10 → 14px and `BEND_H` 14 → 16px
  so branches separate visibly, plus a `title` tooltip stating the branch
  count (`43f59f2`). Two "wrong curve" reports were traced: one to the
  user's own data (a task with two real successors — no code bug,
  confirmed by simulating `buildSequenceRail` standalone and by the
  user's DevTools inspection), the other to the real cause below.
- **Root cause, real bug:** `SequenceRail.tsx`'s `LANE_COLORS` still
  referenced the **pre-rename palette** (`teal`/`copper`/`violet`/`sage`/
  `rust`), so any lane using the 2nd–5th color rendered with no color at
  all — invisible. Very likely also the original "às vezes não aparece"
  report. Remapped to the real tokens; the same bug in the new
  `SequenceRailError` (`text-rust-500` → `text-tartarus-500`) was fixed
  too (`9231657`).
- **Polish:** lane spacing back to 11px (`97e6e3c`); hollow first/last
  nodes on the loading placeholder (`3d06f83`); error marker once per
  section, not per row, since it's one shared query (`6d219fe`).

### Unify target pill + input view

2026-09-19 → 2026-09-19 · PRs `sei-xu/khaos#69` and `#70`, merged

Three rounds on the target/due date fields.

- **Round 1** (`#69`, squash `849e372`): `TargetBadge`/`TargetEditor`
  unified into one module (`TargetEditor.tsx`); shared `hasExplicitTime`/
  `isAllDayRange` helpers in `range.ts`; the read-only pill collapses to
  just the start date for an all-day single-day target.
- **Round 2** (`#70`): past targets now read tartarus-red outside the
  Dashboard — `TargetBadge` computes its own "past" state by default
  (`targetEnd()` vs. now) and the "→" follows that color. The Target icon
  in `TargetEditor` became a button that opens the start date's native
  `showPicker()` (needed `forwardRef` on the shared `TextInput`).
- **Round 3** (`#70`): the same convention extended to **Due** — an
  untimed due date now stores at 23:59 (was midnight, which read as
  "start of day" rather than "by end of day") and a due at exactly 23:59
  shows no time. The due input was duplicated in `DueEditor.tsx` and an
  un-migrated inline copy in `TaskDetailModal.tsx` — both fixed.
  `DueBadge` got its own `hasExplicitDueTime` (not-23:59), kept separate
  from `hasExplicitTime` (not-midnight) since that helper is shared with
  `ScheduledBadge`, whose midnight convention is unrelated.

Near-miss caught mid-round: a separate branch off `main` for the due fix
would have silently dropped the round-2 commit because `#70` hadn't merged
yet; caught before pushing and the commit went onto the `#70` branch.
Typecheck, eslint and build clean on every round. `#70` merged (squash)
as `bb298f7`.

**Not verified in the running app** for any of the three rounds (the
sandbox had no live Supabase data). Worth a quick look once deployed: an
overdue target row reads tartarus-red including the arrow; clicking the
target icon pops the date picker; an untimed due date shows no time badge
and behaves as end-of-day wherever it's compared against "now".

### PWA app icon — Chrome no macOS

2026-09-30 → 2026-09-30 · approved by the user

User reported that the app icon doesn't appear when Khaos is turned into an app
from Chrome on macOS — `~/Applications/Chrome Apps.localized/Khaos.app` showed
Chrome's grey "K" monogram fallback instead of the copper star.

**Root cause: environment, not code.** The app for the `Default` profile had
been installed _before_ the manifest existed, so Chrome committed the monogram
as the app's icon. The later manifest update then sat in Chrome's `Pending`
stage, which is only promoted once every window of the app is closed.

~~Reported symptom — fixed on 2026-09-30 by closing the app and reinstalling.~~
Confirmed by direct measurement, not inference: the shim was rewritten at
04:13, `app.icns` now carries a 512 slot with alpha and the copper star inside
Apple's squircle (art measured at 80.5% of the canvas), and both `Pending
Manifest Icons/` and `Pending Trusted Icons/` are gone from the profile. The
stale app under `Profile 6` is gone too.

**What the investigation established** (branch
`hprj/investigation_planning/7db812a4…`; full forensics in `.hprj/handoff.json`):

- On macOS the app icon comes from the **maskable** manifest entry.
  `Trusted Icons/Icons/` exists but is empty — only the maskable set was
  promoted. Degrading that entry would change the app icon.
- One maskable size is enough: Chrome downsamples the seven sizes in
  `Trusted Icons/Icons Maskable/` from the single declared 512.
- The art must stay **square and full-bleed**. Chrome applies the squircle
  itself, so pre-rounding it would produce a double corner.
- An earlier claim that the art violated the maskable safe zone was a false
  premise — it was read off `favicon.svg`, which is not the art in the PNGs —
  and is retracted. Measured: the star's outer radius is 128 px on a 512
  canvas, well inside the 204.8 px safe zone.
- Production serving is fine. The manifest and every icon return 200 with the
  right content types, and `vercel.json`'s catch-all rewrite doesn't swallow
  statics. Nothing to change there.

**Still open — the hardening, now scoped to C and D (see the decision below).**
The real (non-blocking) defect is the inverse of the original diagnosis: the
same `icon-512.png` serves both `any` and `maskable` at 50% fill, so on the
surfaces that consume `any` unmasked the star renders too small.

- **A** (out this round) — split `any` from `maskable`: a new `icon-maskable-512.png` keeps today's art,
  while `icon-192`/`icon-512` and a new `icon-1024` get the star rescaled to
  ~80%; write them all with an alpha channel.
- **B** (out) — generate the icons with a dependency-free Node rasteriser
  (`scripts/gen-icons.mjs`) — not `sharp`, and not by rasterising the SVG. The
  art is a 16-vertex polygon whose geometry is fully determined (outer radius
  13, inner 5, points every 45°), a native dependency is disproportionate here,
  and `sharp`'s output varies across versions, which would defeat the
  idempotency check. `favicon.svg` becomes generated from the same vertex table
  so the SVG and the PNGs can't drift apart again.
- **C —** add `id` and `scope` to `site.webmanifest`. Their absence is the identity
  fragility that produced this incident in the first place.
- **D —** a short README section on the install-time icon cycle: an app icon is
  committed when the app is installed, and a manifest change alone never
  updates an app that already exists.
- Caveat to flag before shipping: the new anti-aliasing changes the maskable's
  bytes even at an identical scale, so the deploy needs one more
  close-every-window cycle before Chrome promotes the icon. Expect it — it
  isn't a regression.
- Verification is typecheck + lint + build + manual checks (no test suite, per
  this repo's convention), plus a bounding-box measurement of each PNG against
  the `#161b22` background. That measurement is precisely what would have
  caught the false safe-zone premise. Note that `npm run lint` does not cover
  `.mjs` files, and extending it would break `--max-warnings 0`.

**Decision, 2026-09-30: do C and D only.** Investigation and planning are
closed on that scope; implementation is the next phase.

- **C and D are in.** `id`/`scope` is a two-line change, and `"id": "/"` is
  identity-neutral — the default id already resolves to `start_url`, so it
  describes existing behaviour rather than changing it, which is also why it
  won't trigger another icon cycle. The README note is the highest return per
  effort here: the whole incident reduces to "app icons are committed at
  install time".
- **A is out this round.** The browser tab is already served by `favicon.svg`
  at ~81%, so the only genuinely visible symptom of the 50% fill is
  `apple-touch-icon.png` on an iPhone home screen, and no Android or Windows
  surface is in play. Worth revisiting only if the iOS home screen starts
  mattering.
- **B is out.** Its beneficiary is future debugging, not the app: the SVG/PNG
  drift never broke anything a user sees — it made an earlier investigation
  assert something false. Hand-writing a PNG encoder and rasteriser to
  regenerate five images that change almost never is a maintenance liability
  for a solo project. If A is ever done, generating the PNGs once and
  committing them is enough.

Because A and B are out, nothing about the icon files changes, so the
close-every-window caveat above does not apply to this round, and the
verification narrows to: typecheck, lint, build, the manifest parsing with
both new fields, and — the one that matters — confirming after deploy that the
installed app is still the _same_ app (no second `Khaos.app`, same profile
directory `ojedpaiddfgkpgbnmlmlmagnkjbdekfk`, star icon intact). If a duplicate
app appears or the monogram returns, `"id"` wasn't neutral and C gets reverted.

**Implemented on 2026-09-30 — C and D are done; the item stays open pending
approval.**

- ~~**C** — `"id": "/"` and `"scope": "/"` added to `public/site.webmanifest`.~~
  Verified that the change adds exactly those two keys and alters nothing else:
  the three icon entries are byte-identical to the previous revision, which is
  what this scope required.
- ~~**D** — `## PWA e ícones` section added to `README.md`~~, between
  "Estrutura de arquivos" and "Documentação": the production URL, the four
  non-obvious facts (icon committed at install time; update held in `Pending`
  until every window closes; on macOS the maskable entry governs the app icon;
  maskable art stays square because Chrome applies the squircle), and the
  macOS icon-cache commands as a last resort.

The whole diff is two files and +30 lines. Verification: `npm run typecheck`
clean, `npm run build` clean (`dist/site.webmanifest` carries both new fields,
icons unchanged), manifest parses with `id` and `scope` present.
**`npm run lint` fails, but not because of this change** — all 16 problems are
in `src/` files this branch never touches, and neither `.webmanifest` nor `.md`
is matched by eslint's `--ext`. Tracked separately under
[`npm run lint` fails on main](#npm-run-lint-fails-on-main).

~~**Post-deploy identity check — done 2026-09-30, and clean.**~~ Production serves the manifest with
`id=/` and `scope=/` and the same three icon entries, and the identity risk did
not materialise: still a single `Khaos.app` under
`~/Applications/Chrome Apps.localized/` with its mtime unchanged from before the
deploy (so Chrome never rewrote the shim), the profile directory still
`ojedpaiddfgkpgbnmlmlmagnkjbdekfk`, and no `Pending` directories for this app.
`"id": "/"` was neutral, as expected. The user confirmed the same from their
side.

~~**Visual check across the macOS surfaces — confirmed 2026-09-30.**~~ The user
reported the icon correct in the Dock, Launchpad, Spotlight and Cmd+Tab.

Nothing technical was left outstanding, and the user approved the item on
2026-09-30.

Roadmap check: `05-roadmap.md` lists the PWA under "Concluído" and puts a
native mobile app explicitly out of scope. This only hardens the existing PWA,
so it contradicts no registered phase.

### Cmd + Enter should submit and close the task modal

2026-10-12 → 2026-10-12 · approved by the user (merge of
[PR #83](https://github.com/sei-xu/khaos/pull/83))

Pedido do usuário: Cmd+Enter (ou Ctrl+Enter) deve "submeter e fechar" o
modal de detalhe de task — hoje só funcionava no modal "New task" do
QuickAddBar.

`Modal` (`src/components/common/ui.tsx`) já tinha o atalho — se a prop
opcional `onSubmit` existisse, Cmd/Ctrl+Enter chamava e fechava — mas
`TaskDetailModal.tsx` nunca passava `onSubmit`, porque salva campo a campo
(debounce de 500ms + flush no blur) em vez de ter uma ação de "save" única.

Mudanças:

1. `TaskDetailModal.tsx` ganhou `submitAndClose()`: tira o foco do elemento
   ativo dentro do modal (reaproveita todo caminho de commit por `onBlur` —
   nome, estimate, item de checklist, log de tempo — sem duplicar lógica),
   chama `flushName()`/`flushEstimate()` como rede de segurança para o
   debounce ainda pendente, cria o item pendente em "Add a task item..." (
   extraído de `addItem` para `createPendingItem()`, reusado pelo `<form>`
   normal) e só então chama `onClose()`. Passado como `onSubmit` do
   `<Modal>`.
2. `Modal` (`ui.tsx`) passou a exigir que o Cmd/Ctrl+Enter se origine
   dentro do dialog (`dialogRef.current?.contains(e.target)`) — o listener
   é global no `document`, e o composer do `ChatPanel` (sempre montado no
   rail direito) também usa Cmd+Enter; sem essa checagem, um Cmd+Enter no
   composer dispararia o submit do modal de task aberto por cima.

Verificação: `npm run typecheck`, `npm run lint` e `npm run build` limpos
(sem suite de testes no repo). Manual no `npm run dev`, numa task real:
editar o campo Estimate e apertar Cmd+Enter antes dos 500ms do debounce —
modal fechou e o valor novo persistiu ao reabrir (confirmado por ciclo
completo: 60→75→reload→75→de volta a 60); digitar em "Add a task item..."
e Cmd+Enter — item criado e modal fechado (confirmado reabrindo, depois
removido o item de teste); Escape ainda fecha o modal normalmente. Não
testado via chat real contra o `ChatPanel` para evitar efeito colateral no
bot/dados do usuário — mas a sobreposição do modal (`z-50`, cobre a tela
inteira) já impede o composer de receber o Cmd+Enter enquanto o modal está
aberto, o que a mudança 2 reforça para qualquer handler global futuro.
