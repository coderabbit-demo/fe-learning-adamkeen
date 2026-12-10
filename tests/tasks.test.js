import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

const owner = 1;
const otherOwner = 2;
const emptyOwner = 3;
const ownerTasks = Array.from({ length: 22 }, (_, index) => ({
  id: (index + 1) * 2,
  user_id: owner,
  title: `Task ${index + 1}`,
  done: index % 2,
}));

let db;
let server;

before(async () => {
  const originalPath = process.env.DB_PATH;
  process.env.DB_PATH = ":memory:";
  let app;
  try {
    ({ db } = await import("../src/db/index.js"));
    ({ default: app } = await import("../src/app.js"));
  } finally {
    if (originalPath === undefined) delete process.env.DB_PATH;
    else process.env.DB_PATH = originalPath;
  }

  const insert = db.prepare("INSERT INTO tasks (id, user_id, title, done) VALUES (?, ?, ?, ?)");
  // Insert in reverse ID order, with another owner's rows between this owner's rows.
  for (const task of [...ownerTasks].reverse()) {
    insert.run(task.id, task.user_id, task.title, task.done);
    insert.run(task.id - 1, otherOwner, "Other owner's task", 0);
  }

  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
});

after(async () => {
  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  } finally {
    db?.close();
  }
});

async function getTasks(query = "", user = owner) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/tasks${query}`, {
    headers: { Authorization: `Bearer ${user}` },
  });
  assert.equal(response.status, 200);
  return response.json();
}

test("GET /tasks returns the first 20 tasks in ID order by default", async () => {
  assert.deepEqual(await getTasks(), {
    items: ownerTasks.slice(0, 20),
    page: { total: 22, limit: 20, offset: 0, page: 1, pages: 2, hasMore: true },
  });
});

test("GET /tasks applies the offset and limit within the authenticated owner's tasks", async () => {
  assert.deepEqual(await getTasks("?limit=4&offset=5"), {
    items: ownerTasks.slice(5, 9),
    page: { total: 22, limit: 4, offset: 5, page: 2, pages: 6, hasMore: true },
  });
});

test("GET /tasks returns a partial final page with no next page", async () => {
  assert.deepEqual(await getTasks("?limit=20&offset=20"), {
    items: ownerTasks.slice(20),
    page: { total: 22, limit: 20, offset: 20, page: 2, pages: 2, hasMore: false },
  });
});

test("GET /tasks reports no next page when a full page ends at the total", async () => {
  assert.deepEqual(await getTasks("?limit=11&offset=11"), {
    items: ownerTasks.slice(11),
    page: { total: 22, limit: 11, offset: 11, page: 2, pages: 2, hasMore: false },
  });
});

test("GET /tasks reports the capped limit and applies the requested offset", async () => {
  assert.deepEqual(await getTasks("?limit=101&offset=1"), {
    items: ownerTasks.slice(1),
    page: { total: 22, limit: 100, offset: 1, page: 1, pages: 1, hasMore: false },
  });
});

test("GET /tasks preserves an out-of-range offset and returns no items", async () => {
  assert.deepEqual(await getTasks("?limit=4&offset=24"), {
    items: [],
    page: { total: 22, limit: 4, offset: 24, page: 7, pages: 6, hasMore: false },
  });
});

test("GET /tasks returns empty pagination for a user without tasks", async () => {
  assert.deepEqual(await getTasks("", emptyOwner), {
    items: [],
    page: { total: 0, limit: 20, offset: 0, page: 1, pages: 1, hasMore: false },
  });
});
