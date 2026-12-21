import test from "node:test";
import assert from "node:assert";
import { can, isValidRole, ROLE_PERMISSIONS } from "../src/lib/permissions.js";

test("viewers can only read", () => {
  assert.ok(can("viewer", "task:read"));
  assert.ok(!can("viewer", "task:create"));
  assert.ok(!can("viewer", "task:delete"));
});

test("members cannot delete or manage members", () => {
  assert.ok(can("member", "task:update"));
  assert.ok(!can("member", "task:delete"));
  assert.ok(!can("member", "member:manage"));
});

test("owners and admins can manage members", () => {
  assert.ok(can("owner", "member:manage"));
  assert.ok(can("admin", "member:manage"));
});

test("unknown roles get nothing", () => {
  assert.ok(!can("guest", "task:read"));
  assert.ok(!isValidRole("guest"));
  assert.deepEqual(Object.keys(ROLE_PERMISSIONS), ["owner", "admin", "member", "viewer"]);
});
