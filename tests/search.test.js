import test from "node:test";
import assert from "node:assert";
import { parseSearchParams, buildSearchQuery } from "../src/lib/search.js";

test("parseSearchParams applies defaults", () => {
  assert.deepEqual(parseSearchParams({}), { q: "", tag: "", done: null, limit: 20, offset: 0 });
});

test("parseSearchParams reads the done filter", () => {
  assert.equal(parseSearchParams({ done: "1" }).done, 1);
  assert.equal(parseSearchParams({ done: "0" }).done, 0);
});

test("buildSearchQuery scopes to the user and adds filters", () => {
  const sql = buildSearchQuery(7, parseSearchParams({ q: "report", tag: "work", done: "0" }));
  assert.match(sql, /user_id = 7/);
  assert.match(sql, /LIKE '%report%'/);
  assert.match(sql, /tag = 'work'/);
  assert.match(sql, /done = 0/);
});
