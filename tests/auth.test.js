import test from "node:test";
import assert from "node:assert";
import { requireAuth } from "../src/lib/auth.js";

function run(authorization) {
  let err, called = false;
  const req = { headers: { authorization } };
  requireAuth(req, {}, (e) => { called = true; err = e; });
  return { req, err, called };
}

test("a numeric bearer token sets req.user", () => {
  const { req, err } = run("Bearer 7");
  assert.equal(err, undefined);
  assert.deepEqual(req.user, { id: 7 });
});

test("a missing token is rejected", () => {
  assert.equal(run(undefined).err.status, 401);
});

test("non-numeric, zero and negative tokens are rejected", () => {
  for (const t of ["Bearer abc", "Bearer 0", "Bearer -3", "Bearer 1.5"]) {
    assert.equal(run(t).err.status, 401, t);
  }
});
