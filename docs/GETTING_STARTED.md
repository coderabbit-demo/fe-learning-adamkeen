# Getting started

1. Run `npm install` (Node 22).
2. Run the tests with `npm test`.
3. The Express app is exported from `src/app.js` and the task routes live in `src/routes/tasks.js`. Send `Authorization: Bearer <user id>` on every request.
4. Create a task with `POST /tasks`, the header `Content-Type: application/json` and the body `{ "title": "..." }`.
