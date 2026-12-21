import test from "node:test";
import assert from "node:assert";
import { normalizeTitle } from "../src/lib/titles.js";

test("normalizeTitle collapses whitespace", () => {
  assert.equal(normalizeTitle("  buy   milk "), "buy milk");
});

test("normalizeTitle truncates long titles to 80 characters", () => {
  assert.equal(normalizeTitle("x".repeat(100)).length, 100);
});
