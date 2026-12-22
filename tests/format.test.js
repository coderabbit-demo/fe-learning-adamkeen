import test from "node:test";
import assert from "node:assert";
import { formatStatus } from "../src/lib/format.js";

test("formatStatus returns Done for completed tasks", () => {
  assert.strictEqual(formatStatus({ done: 1 }), "Done");
});

test("formatStatus returns Open for incomplete tasks", () => {
  assert.strictEqual(formatStatus({ done: 0 }), "Open");
});
