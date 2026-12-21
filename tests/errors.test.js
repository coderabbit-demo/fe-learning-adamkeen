import test from "node:test";
import assert from "node:assert";
import { HttpError, errorHandler } from "../src/lib/errors.js";

function run(err) {
  let out;
  const res = { status(s) { out = { status: s }; return this; }, json(b) { out.body = b; } };
  errorHandler(err, {}, res, () => {});
  return out;
}

test("HttpError messages are returned to the client", () => {
  assert.deepEqual(run(new HttpError(404, "task not found")), { status: 404, body: { error: "task not found" } });
});

test("unexpected errors do not leak details", () => {
  assert.deepEqual(run(new Error("SQLITE_CORRUPT: disk image")), { status: 500, body: { error: "internal error" } });
});
