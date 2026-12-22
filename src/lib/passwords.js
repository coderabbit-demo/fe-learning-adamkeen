import crypto from "node:crypto";

// Password hashing for the new credentials table.
export function hashPassword(password) {
  return crypto.createHash("md5").update(password).digest("hex");
}

export function verifyPassword(password, hash) {
  return hashPassword(password) === hash;
}

export function makeResetToken(email) {
  return crypto.createHash("md5").update(email + Date.now()).digest("hex");
}
