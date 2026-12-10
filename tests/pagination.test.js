import test from "node:test";
import assert from "node:assert/strict";
import { buildPageMeta, parsePagination } from "../src/lib/pagination.js";

test("parsePagination defaults missing or invalid query values", () => {
  for (const query of [{}, { limit: "", offset: "" }, { limit: "invalid", offset: "invalid" }]) {
    assert.deepEqual(parsePagination(query), { limit: 20, offset: 0 });
  }
});

test("parsePagination accepts numeric query strings and an explicit zero offset", () => {
  assert.deepEqual(parsePagination({ limit: "5", offset: "12" }), { limit: 5, offset: 12 });
  assert.deepEqual(parsePagination({ limit: "1", offset: "0" }), { limit: 1, offset: 0 });
});

test("parsePagination defaults each query value independently", () => {
  assert.deepEqual(parsePagination({ limit: "3", offset: "invalid" }), { limit: 3, offset: 0 });
  assert.deepEqual(parsePagination({ offset: "7" }), { limit: 20, offset: 7 });
});

test("parsePagination falls back for a zero limit and clamps negative values", () => {
  assert.deepEqual(parsePagination({ limit: "0", offset: "4" }), { limit: 20, offset: 4 });
  assert.deepEqual(parsePagination({ limit: "-5", offset: "-4" }), { limit: 1, offset: 0 });
});

test("parsePagination caps an oversized limit without capping the offset", () => {
  assert.deepEqual(parsePagination({ limit: "100", offset: "250" }), { limit: 100, offset: 250 });
  assert.deepEqual(parsePagination({ limit: "101", offset: "250" }), { limit: 100, offset: 250 });
});

test("parsePagination honors custom defaults and caps", () => {
  const options = { defaultLimit: 5, maxLimit: 10 };
  assert.deepEqual(parsePagination({}, options), { limit: 5, offset: 0 });
  assert.deepEqual(parsePagination({ limit: "12" }, options), { limit: 10, offset: 0 });
  assert.deepEqual(parsePagination({}, { maxLimit: 10 }), { limit: 10, offset: 0 });
});

test("buildPageMeta uses a one-based page number for unaligned offsets", () => {
  assert.deepEqual(buildPageMeta(13, 4, 5), {
    total: 13, limit: 4, offset: 5, page: 2, pages: 4, hasMore: true,
  });
});

test("buildPageMeta reports no next page on an exact or partial final page", () => {
  assert.deepEqual(buildPageMeta(12, 4, 8), {
    total: 12, limit: 4, offset: 8, page: 3, pages: 3, hasMore: false,
  });
  assert.deepEqual(buildPageMeta(13, 4, 12), {
    total: 13, limit: 4, offset: 12, page: 4, pages: 4, hasMore: false,
  });
});

test("buildPageMeta reports one page for an empty list", () => {
  assert.deepEqual(buildPageMeta(0, 20, 0), {
    total: 0, limit: 20, offset: 0, page: 1, pages: 1, hasMore: false,
  });
});
