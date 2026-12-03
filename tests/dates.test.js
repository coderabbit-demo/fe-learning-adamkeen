import test from "node:test";
import assert from "node:assert";
import { isOverdue } from "../src/lib/dates.js";

const now = new Date("2026-12-01T12:00:00Z");

test("isOverdue is false when there is no due date", () => {
  assert.strictEqual(isOverdue(null, now), false);
});

test("isOverdue is true for a past due date", () => {
  assert.strictEqual(isOverdue("2026-11-30T12:00:00Z", now), true);
});

test("isOverdue is false for a future due date", () => {
  assert.strictEqual(isOverdue("2026-12-05T12:00:00Z", now), false);
});

test("isOverdue is false for an unparseable due date", () => {
  assert.strictEqual(isOverdue("not a date", now), false);
});
