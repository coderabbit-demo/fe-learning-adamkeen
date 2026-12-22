import test from "node:test";
import assert from "node:assert";
import { createAuditLog } from "../src/lib/audit.js";

const fixedNow = () => "2026-01-01T00:00:00.000Z";

test("record stores who did what to which resource", () => {
  const log = createAuditLog({ now: fixedNow });
  const e = log.record(7, "create", "task", 1);
  assert.deepEqual(e, { at: fixedNow(), userId: 7, action: "create", resource: "task", resourceId: 1 });
  assert.equal(log.size, 1);
});

test("record rejects unknown actions", () => {
  assert.throws(() => createAuditLog().record(1, "explode", "task", 1), /unknown audit action/);
});

test("forUser and forResource filter entries", () => {
  const log = createAuditLog({ now: fixedNow });
  log.record(1, "create", "task", 10);
  log.record(2, "update", "task", 10);
  log.record(1, "archive", "task", 11);
  assert.equal(log.forUser(1).length, 2);
  assert.deepEqual(log.forResource("task", 10).map((e) => e.userId), [1, 2]);
});

test("recent returns newest first and the log is capped", () => {
  const log = createAuditLog({ now: fixedNow, limit: 3 });
  for (let i = 1; i <= 5; i++) log.record(1, "update", "task", i);
  assert.equal(log.size, 3);
  assert.deepEqual(log.recent(2).map((e) => e.resourceId), [5, 4]);
});
