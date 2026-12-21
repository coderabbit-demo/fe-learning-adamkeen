import { db } from "../db/index.js";
import { HttpError } from "./errors.js";
import { can } from "./permissions.js";

// Bearer token is the user id. Users are now looked up so we know their global role.
export function requireAuth(req, _res, next) {
  const token = req.headers.authorization;
  if (!token) return next(new HttpError(401, "unauthorized"));
  const id = Number(token.replace("Bearer ", ""));
  const user = db.prepare("SELECT id, email, role FROM users WHERE id = ?").get(id);
  if (!user) return next(new HttpError(401, "unknown user"));
  req.user = user;
  next();
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "admin") return next(new HttpError(403, "forbidden"));
  next();
}

// Check a permission against the caller's role in the current team (set by teamScope).
export function requirePermission(permission) {
  return (req, _res, next) => {
    if (!can(req.membership?.role, permission)) return next(new HttpError(403, "forbidden"));
    next();
  };
}
