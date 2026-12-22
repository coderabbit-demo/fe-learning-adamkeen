import test from "node:test";
import assert from "node:assert";
import { statusClause, searchClause } from "../src/lib/filters.js";

test("statusClause only accepts known values", () => {
  assert.equal(statusClause("open"), " AND done = 0");
  assert.equal(statusClause("done"), " AND done = 1");
  assert.equal(statusClause("1; DROP TABLE tasks"), "");
  assert.equal(statusClause(undefined), "");
});

test("searchClause is empty for blank queries", () => {
  assert.deepEqual(searchClause(""), { sql: "", params: [] });
  assert.deepEqual(searchClause("   "), { sql: "", params: [] });
  assert.deepEqual(searchClause(undefined), { sql: "", params: [] });
});

test("searchClause escapes LIKE wildcards", () => {
  const { sql, params } = searchClause("50%_off");
  assert.match(sql, /LIKE \?/);
  assert.deepEqual(params, ["%50\\%\\_off%"]);
});
