import test from "node:test";
import assert from "node:assert";
import { validateCommentBody, MAX_COMMENT_LENGTH } from "../src/lib/comments.js";

test("rejects empty and non-string bodies", () => {
  assert.equal(validateCommentBody(""), "body required");
  assert.equal(validateCommentBody("   "), "body required");
  assert.equal(validateCommentBody(42), "body required");
});

test("rejects bodies over the length limit", () => {
  assert.equal(validateCommentBody("x".repeat(MAX_COMMENT_LENGTH + 1)), "body too long");
});

test("accepts a normal comment", () => {
  assert.equal(validateCommentBody("Blocked on design review"), null);
});
