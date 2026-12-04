# Roadmap

Format: **Now** is the single epic in progress, broken into tasks. **Next** is ordered,
one line per epic; an epic is broken into tasks when it moves to Now. **Later** is an
unordered backlog. **Done** keeps one line per finished epic.

## Now

### Project-scoped access instead of `userId` on every query

- [ ] Make `ProjectAccessService` the single access check for project data
- [ ] Filter `Key` / `KeyValue` queries by `projectId` after the access check
- [ ] Tests: another user's project returns 404 in every service
- [ ] Update `DATA_MODEL.md` and `ARCHITECTURE.md`

## Next

1. API tokens (hashed, scoped to projects, read/write), token management in the profile UI
2. Public REST API v1 + OpenAPI (existing RPC endpoints stay for the frontend)
3. Plural forms / ICU messages: storage format, import, export
4. MCP server on top of the REST API

## Later

- Fail-fast configuration: refuse to start without required env vars
- Rate limiter: key by IP + email, do not trust `X-Forwarded-For` without a proxy
- Docker deploy, backups, error tracking (Sentry)
- Single-node replica set for real transactions
- Orphaned data: values of removed languages, hard delete of soft-deleted projects
- Typing: Mongoose schemas vs interfaces, remove `any`
- Split `Editor.tsx` (frontend), move the language fixture out of `src`
- Merge on re-import instead of duplicating the tree
- Move root docs (`CONFIGURATION`, `EMAIL_FLOWS`, `IMPORT_EXPORT`, `INVENTORY_CLEANUP`) into `docs/`

## Done

- 2026-12: tests (unit, integration, e2e) and CI; export fixed and escaped per platform;
  search and listing fixes; all-or-nothing import; unique ids; docker-compose; AGPL-3.0 license
