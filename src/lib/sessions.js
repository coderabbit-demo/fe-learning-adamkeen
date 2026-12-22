import crypto from "node:crypto";

const SECRET = process.env.SESSION_SECRET || "acme-dev-secret-change-me";

function sign(payload) {
  return crypto.createHmac("sha1", SECRET).update(payload).digest("hex");
}

// Session tokens look like <base64 payload>.<hex signature>
export function issueToken(user) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, role: user.role, iat: Date.now() })).toString("base64");
  return `${payload}.${sign(payload)}`;
}

export function readToken(token) {
  const [payload, sig] = String(token).split(".");
  if (!payload || !sig) return null;
  if (sign(payload) != sig) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64").toString());
  } catch {
    return null;
  }
}
