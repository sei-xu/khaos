# Khaos — Setup

## Pré-requisitos

- Node.js 18+ e npm
- Conta no Supabase (região São Paulo)
- [Supabase CLI](https://supabase.com/docs/guides/cli) para migrações e Edge Functions
- Uma chave de API da Anthropic

## Instalação

```bash
git clone <repo>
cd khaos
npm install
cp .env.example .env
```

Preencha `.env` (ver `.env.example` para os comentários de cada variável):

```
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key legada, formato JWT>
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key nova>
VITE_LLM_MODEL=claude-sonnet-5
VITE_APP_PASSWORD_HASH=
VITE_USE_HTTPS=
```

- `VITE_SUPABASE_PUBLISHABLE_KEY` precisa ser **igual** à
  `SUPABASE_ANON_KEY` que a Edge Function `anthropic-proxy` recebe
  automaticamente do Supabase — é o que autentica o app a chamar o proxy do
  Claude. Ver o comentário em `src/lib/chat/client.ts` se isso começar a
  dar 401 sem motivo aparente.
- `VITE_APP_PASSWORD_HASH` habilita um gate de senha simples
  (`src/components/layout/PasswordGate.tsx`); deixe vazio em desenvolvimento.
  Para gerar o hash: `echo -n "sua-senha" | sha256sum`.
- `VITE_USE_HTTPS` — o dev server roda em HTTPS por padrão (certificado
  local via mkcert); defina `false` para HTTP puro.

Nenhuma chave de IA vai no `.env` do frontend — `ANTHROPIC_API_KEY` fica
apenas do lado do servidor, como secret da Edge Function (ver abaixo).

## Banco de dados

O projeto Supabase já existente é a fonte de verdade; para recriar do zero:

1. Crie um projeto no Supabase (região South America - São Paulo)
2. Rode as migrações: `npm run db:push` (equivalente a
   `supabase db push --linked`)
3. Ou aplique `schema.sql` diretamente pelo SQL Editor

Para atualizar `schema.sql` a partir do banco vivo (depois de rodar
migrações novas):

```bash
npm run db:dump   # supabase db dump --linked --schema public -f schema.sql
                   # + gen:edge-schema (regenera o schema embutido do bot do Telegram)
```

**Nunca cole uma connection string com senha, ou qualquer outra credencial,
em um arquivo de documentação.** Se precisar de acesso direto ao Postgres,
gere/rotacione a senha pelo painel do Supabase e guarde-a num gerenciador de
segredos, não em texto no repositório ou na vault de notas.

## Rodando o app

```bash
npm run dev        # vite dev server
npm run build      # build de produção
npm run preview    # preview do build
npm run typecheck
npm run lint
npm run format
```

## Deploy

- **Frontend** — Vercel. Push em `main` já dispara o deploy automático (ver
  `vercel.json` — SPA rewrite para `index.html`). Sem etapa de deploy manual
  documentada além disso.
- **Migrações e Edge Functions** — automáticos quando há um release (tag
  `vX.Y.Z`), pelo workflow `.github/workflows/supabase-deploy.yml`; merge na
  `main` sem release não toca o Supabase. Ele pega a maior tag, compara com a
  última implantada com sucesso (`refs/deployed/supabase`) e só faz o
  necessário: `db push` se há `.sql` novo em `supabase/migrations/`; deploy das
  funções cujo código (incluindo o que importam de `_shared/` e `src/`) mudou;
  todas se `config.toml` ou o import map mudarem. As migrações vão primeiro e,
  se falharem, nenhuma função sobe. Sem implantação anterior registrada, vai
  tudo. Tags anteriores a este workflow são ignoradas.

  Tag criada pela CI (com `GITHUB_TOKEN`) não dispara evento de push; por isso o
  workflow também roda quando o `Lint and typecheck` termina na `main`.

  Configuração no GitHub (Settings → Secrets and variables → Actions):

  | Nome                    | Tipo     | Valor                                  |
  | ----------------------- | -------- | -------------------------------------- |
  | `SUPABASE_ACCESS_TOKEN` | secret   | token pessoal (Supabase → Account → Access Tokens) |
  | `SUPABASE_PROJECT_REF`  | variable | ref do projeto (o da URL do painel)    |

  A senha do Postgres não é necessária: sem ela, o CLI usa o access token para
  criar um login temporário no banco.

  Para rodar à mão (`all=true` força tudo, a partir da maior tag):

```bash
gh workflow run supabase-deploy.yml --ref main -f all=true
```

  Cuidados: o frontend (Vercel) sobe no merge, **antes** do release que aplica a
  migração, então um PR com migração ou mudança em função precisa pedir release
  e o frontend tem de tolerar o intervalo; migração destrutiva vai direto para
  produção no release; função apagada do repositório **não** é apagada no
  Supabase (`supabase functions delete <nome>`).

- **Secrets das Edge Functions** (nunca em `.env` do frontend):

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
supabase secrets set TELEGRAM_BOT_TOKEN=...
supabase secrets set TELEGRAM_WEBHOOK_SECRET=$(openssl rand -hex 32)
supabase secrets set TELEGRAM_ALLOWED_CHAT_IDS=<chat id>
supabase secrets set KHAOS_CRON_SECRET=$(openssl rand -hex 32)
supabase secrets set OVERSIGHT_LLM_MODEL=claude-haiku-4-5   # opcional, é o default
supabase secrets set GOOGLE_CLIENT_ID=...
supabase secrets set GOOGLE_CLIENT_SECRET=...
supabase secrets set GOOGLE_OAUTH_REDIRECT_URI=https://<project-ref>.supabase.co/functions/v1/google-calendar-oauth
supabase secrets set GOOGLE_OAUTH_SETUP_SECRET=$(openssl rand -hex 32)
supabase secrets set PLACE_AUTOCOMPLETE_PROVIDER=photon          # opcional, é o default ('photon' | 'google' | 'none')
supabase secrets set PLACE_AUTOCOMPLETE_PHOTON_URL=https://...   # opcional, instância própria do Photon
supabase secrets set GOOGLE_PLACES_API_KEY=...                   # só se PLACE_AUTOCOMPLETE_PROVIDER=google
```

Setup completo do bot do Telegram (webhook, allowlist, cron do digest e dos
lembretes) está em
`supabase/functions/telegram-bot/README.md`. Setup do cron do oversight
agent está comentado no topo de
`supabase/functions/oversight-agent/index.ts`.

### Google Calendar

Setup completo (projeto no Google Cloud, OAuth client, escopo, secrets, cron)
está em `supabase/functions/google-calendar-sync/README.md`. Pontos que não
são opcionais:

- **Escopo mínimo:** `https://www.googleapis.com/auth/calendar.events` —
  leitura/escrita de eventos, sem gerência de calendários.
- **Publique a tela de consentimento OAuth** ("In Production", aceitando o
  aviso de app não verificado — é um app de usuário único). Enquanto ela
  ficar em "Testing", o Google expira o refresh token em **7 dias** e a
  sincronização para silenciosamente toda semana; depois de publicar, refaça
  o consentimento uma vez.
- A sincronização só toca `events.event_type = 'fixed'` — `scheduled` e
  `routine` nunca saem do Khaos, e nada vindo do Google se materializa como
  `scheduled`/`routine`. Ver `docs/backlog.md`, "Integração bidirecional com o
  Google Calendar (somente eventos fixed)", para a decisão e o raciocínio.

## Testando o chat

Com o app rodando (`npm run dev`), abra a página do Assistant e converse
normalmente — não há endpoint HTTP próprio para testar via `curl`; toda
chamada ao modelo sai do navegador (ou da Edge Function do Telegram) direto
para `anthropic-proxy`.

## Deploy do frontend (Vercel)

A Vercel não publica a partir da `main` (`vercel.json`). O workflow
`vercel-deploy.yml` publica a maior tag `vX.Y.Z` em produção; para republicar:
`gh workflow run vercel-deploy.yml --ref main -f force=true`.

Configuração no GitHub (Settings → Secrets and variables → Actions):

| Nome                | Tipo     | Valor                                   |
| ------------------- | -------- | --------------------------------------- |
| `VERCEL_TOKEN`      | secret   | Vercel → Account Settings → Tokens      |
| `VERCEL_ORG_ID`     | variable | `orgId` em `.vercel/repo.json`          |
| `VERCEL_PROJECT_ID` | variable | `id` do projeto em `.vercel/repo.json`   |

Os dois ids saem de `npx vercel link` na raiz do repositório (versões da CLI
sem `repo.json` gravam `orgId` e `projectId` em `.vercel/project.json`).
