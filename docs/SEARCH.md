# Task search and tags

All routes require `Authorization: Bearer <userId>`.

| Route | Purpose |
|---|---|
| `GET /tasks/search` | Filter your tasks. Query: `q` (title substring), `tag`, `done` (`0`/`1`), `limit` (default 20), `offset` (default 0). Returns `{ count, results }`. |
| `GET /tasks/tags` | Your tags with usage counts, most used first. |
| `POST /tasks/:id/tags` | Add a tag to a task. Body: `{ "tag": "work" }`. Tags are stored lowercase. |

Search is rate limited to 30 requests per minute per client.
