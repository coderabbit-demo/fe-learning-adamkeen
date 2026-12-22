import test from "node:test";
import assert from "node:assert";

process.env.DB_PATH = ":memory:";
const { default: app } = await import("../src/app.js");
const { db } = await import("../src/db/index.js");

test("DELETE /tasks/completed removes only finished tasks for the caller", async () => {
  db.prepare("INSERT INTO users (id, email, name) VALUES (1, 'a@x.test', 'A'), (2, 'b@x.test', 'B')").run();
  const add = db.prepare("INSERT INTO tasks (user_id, title, done) VALUES (?, ?, ?)");
  add.run(1, "open one", 0);
  add.run(1, "done one", 1);
  add.run(2, "other user done", 1);

  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/tasks/completed`, { method: "DELETE", headers: { authorization: "Bearer 1" } });
  const body = await res.json();
  server.close();

  assert.deepEqual(body, { removed: 1 });
  assert.deepEqual(db.prepare("SELECT title FROM tasks WHERE user_id = 1").all(), [{ title: "open one" }]);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM tasks WHERE user_id = 2").get().n, 1);
});

test("PATCH /tasks/:id rejects a non-boolean done value", async () => {
  const id = db.prepare("INSERT INTO tasks (user_id, title, done) VALUES (1, 'patch me', 0)").run().lastInsertRowid;
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = { authorization: "Bearer 1", "content-type": "application/json" };
  const bad = await fetch(`${base}/tasks/${id}`, { method: "PATCH", headers, body: JSON.stringify({ done: "false" }) });
  const good = await fetch(`${base}/tasks/${id}`, { method: "PATCH", headers, body: JSON.stringify({ done: true }) });
  server.close();
  assert.equal(bad.status, 400);
  assert.equal(good.status, 200);
  assert.equal(db.prepare("SELECT done FROM tasks WHERE id = ?").get(id).done, 1);
});
