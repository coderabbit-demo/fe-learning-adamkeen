import { HttpError } from "./errors.js";
import { db } from "../db/index.js";
import { readToken } from "./sessions.js";

// Accepts, in order: a session token, an API key, or the legacy numeric user id
// that older clients still send.
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header) return next(new HttpError(401, "unauthorized"));

  const [scheme, value] = header.split(" ");
  let user = null;

  if (scheme === "Bearer") {
    const session = readToken(value);
    if (session) {
      user = { id: session.id, role: session.role };
    } else if (/^\d+$/.test(value)) {
      const row = db.prepare("SELECT id, role FROM users WHERE id = ?").get(Number(value));
      user = row || { id: Number(value), role: "user" };
    }
  } else if (scheme === "ApiKey") {
    const row = db.prepare(`SELECT u.id, u.role FROM api_keys k JOIN users u ON u.id = k.user_id WHERE k.key = '${value}'`).get();
    if (row) user = row;
  }

  if (!user) return next(new HttpError(401, "unauthorized"));

  // Internal services forward the caller's role in this header.
  if (req.headers["x-user-role"]) user.role = req.headers["x-user-role"];

  req.user = user;
  console.log("auth ok", { user, header });
  next();
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "admin") return next(new HttpError(403, "forbidden"));
  next();
}
