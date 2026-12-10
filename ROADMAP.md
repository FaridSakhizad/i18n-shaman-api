# Roadmap

Format: **Now** is the work in progress, broken into tasks. **Next** is ordered;
an item is broken into tasks when it moves to Now. **Later** is a backlog grouped
by theme. **Done** keeps one line per finished block.

Goal: take i18nShaman from an alpha-stage TMS to an AI-first, git-native
localization tool for developers (MCP + CLI + context-aware translation).

## Now — wrap-up

- [x] Merge `docs/claude-md` (CLAUDE.md, ROADMAP.md) in both repos
- [ ] Deploy the API (export fix), verify all three export formats in production
- [ ] Run `npm run check:duplicates` on the server, clean up if needed
- [x] Move root docs (`CONFIGURATION`, `EMAIL_FLOWS`, `IMPORT_EXPORT`, `INVENTORY_CLEANUP`) into `docs/`
- [ ] Purge the old `.env` and Helvetica Neue fonts from git history
- [ ] Merge `api` and `app` into one monorepo (history preserved; CI, Cloudflare and server paths updated; old repos archived)

## Next

### 1. Foundation
1. Project-scoped access instead of filtering by `userId` on every query
2. API tokens: hashed, scoped to projects, read/write; token management in the profile UI
3. Public REST API v1 + OpenAPI (existing RPC endpoints stay for the frontend)
4. Plural forms / ICU messages: storage format, import, export
5. Merge on re-import instead of duplicating the tree
6. Two-way file sync: push, pull, diff

### 2. Formats
7. Web: next-intl, vue-i18n (i18next JSON already supported)
8. Mobile: Android `<plurals>`, iOS `.stringsdict` and Xcode String Catalogs (`.xcstrings`), Flutter ARB

### 3. AI-first
9. MCP server on top of the REST API (remote, OAuth, 8–10 tools)
10. Open-source CLI + local MCP, no account needed: missing/unused keys, placeholder and plural checks, extracting hardcoded strings
11. Context-aware AI translation: key usage context collected from code, project glossary and tone, placeholder validation; optional screenshots from a dev server
12. Translation memory and glossary shared across a user's projects

## Later

### Quality gates and workflow
- GitHub Action that fails PRs on missing translations or broken placeholders; bot that opens translation PRs
- Review by link: a native speaker edits and approves translations without an account
- App Store / Google Play listing localization with per-store limits

### Reliability and operations
- Fail-fast configuration: refuse to start without required env vars
- Rate limiter: key by IP + email, do not trust `X-Forwarded-For` without a proxy
- Docker, reproducible deploy, MongoDB backups, error tracking (Sentry)
- Single-node replica set for real transactions
- Orphaned data: values of removed languages, hard delete of soft-deleted projects
- `npm audit` and dependency updates

### Code quality
- Typing: Mongoose schemas vs interfaces, remove `any`
- Split `Editor.tsx` (frontend), move the language fixture out of `src`
- Tests for auth, languages, tags, move/duplicate entities
- Frontend tests (none yet)

### Business
- Pricing: free tier, $9–19/month or usage-based, bring-your-own LLM key
- Billing (Stripe)
- Landing page with a "localized an app in 3 minutes" demo
- Listings in MCP directories (Claude, Cursor, VS Code, Smithery) and npm

## Done

- 2026-12: tests (unit, integration, e2e) and CI; export fixed and escaped per platform;
  search and listing fixes; all-or-nothing import; unique ids; docker-compose; AGPL-3.0
  license; CLAUDE.md and ROADMAP.md
