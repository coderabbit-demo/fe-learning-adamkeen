import test from "node:test";
import assert from "node:assert";
import { summarize, tagHistogram, oldestOpen } from "../src/lib/stats.js";

const tasks = [
  { id: 1, title: "a", done: 1, archived: 0, tags: ["home"] },
  { id: 2, title: "b", done: 0, archived: 0, tags: ["home", "urgent"] },
  { id: 3, title: "c", done: 0, archived: 0, tags: ["urgent"] },
  { id: 4, title: "d", done: 1, archived: 1, tags: ["home"] },
];

test("summarize ignores archived tasks in the totals", () => {
  assert.deepEqual(summarize(tasks), { total: 3, done: 1, open: 2, archived: 1, completionRate: 33 });
});

test("summarize handles an empty list", () => {
  assert.deepEqual(summarize([]), { total: 0, done: 0, open: 0, archived: 0, completionRate: 0 });
});

test("tagHistogram sorts by count then name and skips archived tasks", () => {
  assert.deepEqual(tagHistogram(tasks), [{ tag: "home", n: 2 }, { tag: "urgent", n: 2 }]);
});

test("oldestOpen returns open tasks oldest first, capped at n", () => {
  assert.deepEqual(oldestOpen(tasks, 1).map((t) => t.id), [2]);
  assert.deepEqual(oldestOpen(tasks).map((t) => t.id), [2, 3]);
});
