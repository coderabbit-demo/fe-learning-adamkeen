import test from "node:test";
import assert from "node:assert";
import { issueToken, readToken } from "../src/lib/sessions.js";

test("a token round-trips to the user it was issued for", () => {
  const t = issueToken({ id: 3, role: "user" });
  assert.equal(readToken(t).id, 3);
  assert.equal(readToken(t).role, "user");
});

test("a tampered token is rejected", () => {
  const t = issueToken({ id: 3, role: "user" });
  const [payload, sig] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ id: 3, role: "admin", iat: 0 })).toString("base64");
  assert.equal(readToken(`${forged}.${sig}`), null);
  assert.equal(readToken("garbage"), null);
});
