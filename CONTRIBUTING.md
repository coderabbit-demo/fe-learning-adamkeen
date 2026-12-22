# Contributing to Acme Tasks API

## Setup
1. Install Node 22 (matches CI).
2. `npm install`
3. `cp .env.example .env` (the app reads `process.env` directly and does not load `.env` files; export the variables or prefix commands with them)
4. `npm start`

## Tests
`npm test` runs the Node test runner over `tests/`. Set `DB_PATH=:memory:` so tests do not touch your local `tasks.db`.

## Conventions
- Parameterized SQL only. Never build queries with string interpolation.
- Validate input on every route.
- No secrets in code or logs.
- Errors go through `HttpError` in `src/lib/errors.js` and the shared `errorHandler`.

## Pull requests
- Branch from `main`: `feature/<name>` or `fix/<name>`.
- CI runs on every PR. Keep it green.
- CodeRabbit reviews on request: comment `@coderabbitai review`.

## Known gotchas
- Auth is a placeholder: `requireAuth` treats the Bearer value as a numeric user id. It is not real authentication.
- `requireAuth` never sets `req.user.role`, so `requireAdmin` always rejects.
- The database schema is created on import in `src/db/index.js`. There is no migration tooling.
