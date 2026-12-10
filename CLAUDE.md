# CLAUDE.md — i18nShaman API

Guidance for AI coding agents working in this repository. Keep it short; details live in the linked docs.

## Project

i18nShaman is a translation management workspace for developers: a tree of
folders → components → keys, multiple languages per project, tags, search,
JSON import, export to JSON / Android XML / Apple `.strings`.

- This repo: NestJS 11 API, MongoDB (Mongoose), server-side sessions, Pino logs.
- Frontend: separate repo `i18n-shaman-frontend` (React 19 + Vite).
- Solo project, AGPL-3.0-only. Status: post-alpha.
- **Current plan: [`ROADMAP.md`](ROADMAP.md).** Read it at the start of a session.

## Commands

```sh
docker compose up -d          # MongoDB + Mailpit (http://localhost:8025)
npm run start:dev             # API with watch mode (needs .env, see README)
npm run lint
npm run typecheck
npm test                      # unit + integration (in-memory MongoDB)
npm run test:e2e
npm run build
```

Before finishing any change, run `lint`, `typecheck` and `test`. CI runs all of them plus `test:e2e` and `build`.

## Where things are

- `src/main.ts` — bootstrap: CORS, sessions, validation, error filter.
- `src/auth` — sessions, registration, email verification, password reset, guards.
- `src/translations` — projects, key tree, values, languages, tags, search, import, export.
- `src/common` — response envelope, Problem Details filter, logger, rate limit, helpers.
- `src/config/env.ts` — the only place that reads environment variables.
- `src/testing` — in-memory MongoDB helper and fixtures for tests (excluded from build).
- Docs: [`ARCHITECTURE.md`](ARCHITECTURE.md), [`API_CONTRACT.md`](API_CONTRACT.md), [`DATA_MODEL.md`](DATA_MODEL.md); feature notes in [`docs/`](docs) (configuration, email flows, import/export).

## Rules

- **Ownership:** the user id comes only from the session (`@CurrentUserId()`), never from the request. Any operation on keys/values first checks the project via `ProjectAccessService`.
- **Data:** `Key` / `KeyValue` collections are the source of truth; `Project.keys` is legacy and must not be used. Projects are soft-deleted.
- **Responses:** JSON success responses go through `createApiResponse`; errors are thrown as Nest `HttpException`s and normalized to Problem Details. Export endpoints return files directly.
- **Config:** never read `process.env` outside `src/config/env.ts` (enforced by ESLint).
- **Ids:** generate with `generateId()` from `src/common/id.ts`, never `Math.random`.
- **User input in regex:** always `escapeRegExp()` from `src/common/regex.ts`.
- **Imports are all-or-nothing:** keep the rollback in `ImportService.persistImport` working. MongoDB runs standalone in production, so there are no transactions.
- **Export formats are a contract:** any change to export or escaping needs tests in `export.service.spec.ts` / `key-tree.service.spec.ts`.
- **Logging:** never log tokens, reset/verification links, passwords or full email addresses.
- **Callable CommonJS packages:** use default imports (`import archiver from 'archiver'`). `import * as x` is not callable with TypeScript 6.
- No new snake_case transport fields.

## Tests

- Integration tests use `startTestDatabase()` from `src/testing/mongo-memory.ts` and fixtures from `src/testing/fixtures.ts`.
- Add a test for every bug fix that reproduces the bug first.

## Git

- **Do not commit, push, create or switch branches.** Leave changes in the working tree and give the owner a ready-to-use commit message; the owner runs git.
- Never commit `.env` or secrets.
- Update `ROADMAP.md` when a task or epic is finished.
