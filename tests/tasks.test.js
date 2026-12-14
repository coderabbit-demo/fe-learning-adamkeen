import test from "node:test";
import assert from "node:assert";
import { once } from "node:events";

process.env.DB_PATH = ":memory:";
const { default: app } = await import("../src/app.js");

test("placeholder", () => assert.ok(true));

test("only the owner can read, complete, or delete a task", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/tasks`;
  const request = (method, path, user, body) => fetch(base + path, {
    method,
    headers: {
      ...(user === undefined ? {} : { Authorization: `Bearer ${user}` }),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: JSON.stringify(body),
  });

  const title = "Owner's task";
  const created = await request("POST", "", 1, { title });
  assert.equal(created.status, 201);
  const { id } = await created.json();

  const otherTasks = await request("GET", "", 2);
  assert.equal(otherTasks.status, 200);
  assert.deepEqual(await otherTasks.json(), []);

  for (const [user, status, error] of [
    [2, 404, "task not found"],
    [undefined, 401, "unauthorized"],
  ]) {
    const patch = await request("PATCH", `/${id}/done`, user, { done: true });
    assert.equal(patch.status, status);
    assert.deepEqual(await patch.json(), { error });

    const deletion = await request("DELETE", `/${id}`, user);
    assert.equal(deletion.status, status);
    await deletion.body.cancel();
  }

  const ownerTasks = await request("GET", "", 1);
  assert.equal(ownerTasks.status, 200);
  const task = { id, user_id: 1, title, done: 0 };
  assert.deepEqual(await ownerTasks.json(), [task]);

  const updated = await request("PATCH", `/${id}/done`, 1, { done: true });
  assert.equal(updated.status, 200);
  assert.deepEqual(await updated.json(), { ...task, done: 1 });
});
