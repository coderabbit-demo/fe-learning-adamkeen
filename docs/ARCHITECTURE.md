# Architecture

Express + SQLite (`better-sqlite3`), ES modules, no build step.

```
src/
  server.js          process entrypoint, reads PORT
  app.js             builds the Express app and mounts routes
  middleware/        request logging
  routes/
    tasks.js         /tasks: list, create, search, export, stats, update, delete, share
    users.js         /users: list, create
  lib/
    auth.js          requireAuth, requireAdmin
    errors.js        HttpError and the shared errorHandler
    export.js        CSV export and task summary helpers
  db/index.js        opens the database and creates tables on import
tests/               Node test runner
```

## Request flow
`app.js` parses JSON, sets CORS headers, logs the request, routes to `tasks.js` or `users.js`, and any error falls through to `errorHandler`.

## Data model
- `users`: id, email, name, role
- `tasks`: id, user_id, title, done
- `shares`: id, task_id, token
