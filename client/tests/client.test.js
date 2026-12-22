import test from "node:test";
import assert from "node:assert";
import { TasksClient } from "../src/client.js";
import { summarize } from "../src/summary.js";

const fakeFetch = (body, status = 200) => async () => ({ ok: status < 400, status, json: async () => body });

test("list returns the array from the API", async () => {
  const rows = [{ id: 1, title: "a", done: 0 }, { id: 2, title: "b", done: 1 }];
  const client = new TasksClient({ baseUrl: "http://x", userId: 1, fetchImpl: fakeFetch(rows) });
  assert.deepEqual(await client.list(), rows);
});

test("create returns the new id", async () => {
  const client = new TasksClient({ baseUrl: "http://x", userId: 1, fetchImpl: fakeFetch({ id: 9 }, 201) });
  assert.equal(await client.create("write docs"), 9);
});

test("summarize counts open and done tasks", () => {
  assert.equal(summarize([{ done: 0 }, { done: 1 }, { done: 0 }]), "2 open, 1 done");
});
