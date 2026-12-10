# Inventory and Cleanup

This document captures cleanup decisions for the alpha preparation pass.

## Product Repositories

- `api` - NestJS backend.
- `app` - React frontend.

## Cleaned Up

- Removed starter/debug `GET /hello` API route and replaced it with `GET /health`.
- Removed session mutation debug code from the starter controller.
- Removed console-based email template error handling; template rendering now fails with an exception.
- Replaced starter README files with project-specific notes.
- Renamed npm packages to `i18nshaman-api` and `i18nshaman-app`.
- Removed CRA public metadata from the frontend.
- Removed unused `web-vitals` dependency and `reportWebVitals.ts`.
- Removed unused frontend search API helper.
- Removed obsolete language fixture files.
- Removed empty API mail controller.
- Removed project `.DS_Store` files from `api` and `app`.
- Replaced remaining `alert()` calls with system notifications.
- Fixed message removal guards so unknown ids do not remove the last notification/message.

## Intentionally Kept

- `app/src/pages/Storybook` is an internal layout reference surface and must not be treated as dead code.
- `app/src/components/Footer/Footer.css` is a placeholder and must not be treated as dead code.
- `dangerouslySetInnerHTML` in system message/notification renderers is intentionally kept for now. The rendered content is not user-generated.
- `app/src/store/search.ts` is used by editor key rendering and must not be removed.
- Existing product assets under `app/src/assets/images` and `app/src/assets/fonts` are kept until the frontend refresh pass.

## Deferred

- Starter test files that still reference `Hello World` are left for the separate test cleanup pass.
- CRA/Browserslist warnings are left for the `Dependencies and Technical Debt` pass.
- Production domain, env, CORS, cookie, and deploy-specific settings are left for configuration/deploy passes.
- Design archives and source materials kept outside the repositories are not code cleanup targets.
