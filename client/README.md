# Acme Tasks client

A tiny JavaScript client and summary helpers for the Acme Tasks API in the parent folder (`../src`).

The client sends `Authorization: Bearer <user id>` and expects:

- `GET /tasks` returns an array of `{ id, title, done }`
- `POST /tasks` returns `{ id }`

Run it against a local API: `TASKS_API=http://localhost:3000 node src/cli.js`
