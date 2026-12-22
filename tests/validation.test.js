import test from "node:test";
import assert from "node:assert";
import { parseId, parseTitle, parseTag, parseTagList, parseDone, TITLE_MAX } from "../src/lib/validation.js";

const status = (fn) => { try { fn(); } catch (e) { return e.status; } };

test("parseId accepts positive integers only", () => {
  assert.equal(parseId("42"), 42);
  for (const bad of ["0", "-1", "1.5", "abc", "", undefined]) assert.equal(status(() => parseId(bad)), 400, String(bad));
});

test("parseTitle trims, collapses whitespace and enforces the limit", () => {
  assert.equal(parseTitle("  buy   milk "), "buy milk");
  assert.equal(status(() => parseTitle("   ")), 400);
  assert.equal(status(() => parseTitle(5)), 400);
  assert.equal(status(() => parseTitle("x".repeat(TITLE_MAX + 1))), 400);
  assert.equal(parseTitle("x".repeat(TITLE_MAX)).length, TITLE_MAX);
});

test("parseTag lowercases and rejects odd characters", () => {
  assert.equal(parseTag(" Home-Office "), "home-office");
  for (const bad of ["", "a b", "-lead", "semi;colon", "x".repeat(33), null]) assert.equal(status(() => parseTag(bad)), 400, String(bad));
});

test("parseTagList de-duplicates and caps the list", () => {
  assert.deepEqual(parseTagList(["A", "a", "b"]), ["a", "b"]);
  assert.equal(status(() => parseTagList("a")), 400);
  assert.equal(status(() => parseTagList(Array.from({ length: 11 }, (_, i) => `t${i}`))), 400);
});

test("parseDone accepts only real booleans", () => {
  assert.equal(parseDone(true), true);
  assert.equal(parseDone(false), false);
  for (const bad of ["false", "true", 0, 1, null, undefined]) assert.equal(status(() => parseDone(bad)), 400, String(bad));
});
