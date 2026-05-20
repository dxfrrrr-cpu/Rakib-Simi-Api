# Bangla-English Simi Bot API

A Replit-hosted SimSimi-style chatbot backend with Bangla-English mixed replies, teach/learn functionality, and a ready-to-use GoatBot `bby.js` command file.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/simiResponses.ts` — DB tables: `simi_responses`, `teacher_stats`
- `artifacts/api-server/src/routes/simi.ts` — all simi API endpoints
- `bby.js` — GoatBot command file (upload directly to your bot's `scripts/cmds/`)

## API Endpoints

All endpoints are under `/api/simi/`:

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/simi/chat` | Get a chat response `{ text }` |
| POST | `/api/simi/teach` | Teach a new response `{ trigger, responses, userID, userName }` |
| GET | `/api/simi/list` | List all triggers (or `?trigger=...` for specific) |
| DELETE | `/api/simi/remove` | Remove a response `{ trigger, index }` |
| PUT | `/api/simi/edit` | Edit a response `{ trigger, index, newResponse }` |
| GET | `/api/simi/teachers` | Top teacher leaderboard |

## GoatBot bby.js Commands

- `bby [message]` — chat with bot
- `bby teach [question] - [reply1, reply2, ...]` — teach bot a response
- `bby list` — see all taught triggers
- `bby list [question]` — see replies for a specific trigger
- `bby remove [question] - [index]` — remove a reply
- `bby edit [question] - [index] - [new reply]` — edit a reply
- `bby teachers` — top teacher leaderboard
- Triggers on: `baby`, `bby`, `babu`, `bbu`, `jan`, `janu`, `bot`, `জান`, `জানু`, `বেবি`, `wifey`, `hina`, `hinata`

## Architecture decisions

- Teach data stored in PostgreSQL via Drizzle ORM — persists forever on Replit
- `responses` stored as a `text[]` array column per trigger for fast random selection
- Teacher stats tracked in a separate table with upsert for leaderboard
- bby.js reads `SIMI_API_URL` env var so you can override the API URL without editing the file
- After publishing on Replit, update `SIMI_API` in `bby.js` to the `.replit.app` production domain

## Product

Users can chat with the bot in Facebook Messenger group chats using trigger words (baby, bby, জান etc.). Admins can teach the bot custom responses directly from the group chat. The bot falls back to 50+ built-in Bangla-English mixed replies when no taught response exists.

## User preferences

- Bangla-English mixed responses (Banglish style)
- GoatBot compatible bby.js command file
- Teach/list/remove/edit from GC
- Hosted on Replit for full lifetime use

## Gotchas

- After publishing on Replit, update the `SIMI_API` URL in `bby.js` to the production `.replit.app` domain
- Always run `pnpm --filter @workspace/db run push` after schema changes
- The `responses` field in the teach API accepts comma-separated replies: `reply1, reply2, reply3`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
