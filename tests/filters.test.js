import test from "node:test";
import assert from "node:assert";
import { statusClause } from "../src/lib/filters.js";

test("statusClause maps known statuses", () => {
  assert.equal(statusClause("open"), " AND done = 0");
  assert.equal(statusClause("done"), " AND done = 1");
});

test("statusClause ignores unknown values", () => {
  assert.equal(statusClause(undefined), "");
  assert.equal(statusClause("1; DROP TABLE tasks"), "");
});
