import test from "node:test";
import assert from "node:assert";
import { serializeTask, paginate } from "../src/lib/serialize.js";

test("serializeTask maps done to status and hides user_id", () => {
  assert.deepEqual(serializeTask({ id: 1, user_id: 5, title: "a", done: 1 }), { id: 1, title: "a", status: "done" });
  assert.equal(serializeTask({ id: 2, user_id: 5, title: "b", done: 0 }).status, "open");
});

test("paginate returns a cursor only when more rows remain", () => {
  const rows = [1, 2, 3].map((id) => ({ id, title: `t${id}`, done: 0 }));
  const first = paginate(rows, 2);
  assert.equal(first.items.length, 2);
  assert.equal(first.nextCursor, 2);
  assert.equal(paginate(rows.slice(0, 2), 2).nextCursor, null);
});
