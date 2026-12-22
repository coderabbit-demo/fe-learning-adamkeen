import test from "node:test";
import assert from "node:assert";
import { hashPassword, verifyPassword } from "../src/lib/passwords.js";

test("verifyPassword accepts the right password and rejects others", () => {
  const hash = hashPassword("correct horse");
  assert.equal(verifyPassword("correct horse", hash), true);
  assert.equal(verifyPassword("wrong", hash), false);
});
