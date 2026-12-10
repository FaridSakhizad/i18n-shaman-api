# Configuration

Configuration is split between `api` and `app`.

## API

Copy `.env.example` to `.env` in this repo for local development.

Required in production:

- `NODE_ENV=production`
- `PORT`
- `FRONTEND_URL`
- `SECRET`
- Mongo connection: `MONGO_HOST`, `MONGO_PORT`, `MONGO_DB_NAME`, `MONGO_DB_USER`, `MONGO_DB_PASSWORD`, `MONGO_AUTH_SOURCE`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

Local development:

- There are no built-in defaults; missing variables only produce a warning.
- `docker-compose.yml` starts MongoDB and Mailpit; `README.md` has a ready-made local `.env`.

Production session cookies use `sameSite=none` and `secure=true`.
Development session cookies use `sameSite=lax` and `secure=false`.

## App

In the frontend repo, copy `.env.example` to `.env` for local development.

Required:

- `VITE_API_URL`

For local development:

- `VITE_API_URL=http://localhost:4000`

## Notes

- Use `FRONTEND_URL`; the old misspelled `FRONTENT_URL` name is not supported.
- Do not commit real `.env` files.
- Email verification and password reset links are generated from `FRONTEND_URL`.
