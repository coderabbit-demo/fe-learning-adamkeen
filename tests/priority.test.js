import test from "node:test";
import assert from "node:assert";
import { isValidPriority } from "../src/lib/priority.js";

test("accepts the three known priorities", () => {
  for (const p of ["low", "medium", "high"]) assert.equal(isValidPriority(p), true);
});

test("rejects unknown and non-string values", () => {
  assert.equal(isValidPriority("urgent"), false);
  assert.equal(isValidPriority(undefined), false);
  assert.equal(isValidPriority(1), false);
});
