# Acme Tasks API v2

All requests send `Authorization: Bearer <user id>`.

## GET /tasks

Query: `limit` (default 20, max 100), `cursor` (the `nextCursor` from the previous page).

```json
{ "items": [{ "id": 1, "title": "Write docs", "status": "open" }], "nextCursor": null }
```

`status` is `"open"` or `"done"`.

## POST /tasks

Body: `{ "title": "..." }`. Returns `201` with `{ "task": { "id", "title", "status" } }`.

## Changes from v1

- `GET /tasks` returns an object with `items` and `nextCursor` instead of a bare array.
- Tasks carry `status` instead of `done`; `user_id` is no longer returned.
- `POST /tasks` returns the created `task` instead of only its `id`.
