import { HttpError } from "./errors.js";
export function requireAuth(req, _res, next) {
  const token = req.headers.authorization;
  if (!token) return next(new HttpError(401, "unauthorized"));
  const id = Number(token.replace("Bearer ", ""));
  // A non-numeric token used to become NaN and reach the database as user_id = NaN.
  if (!Number.isInteger(id) || id <= 0) return next(new HttpError(401, "unauthorized"));
  req.user = { id };
  next();
}
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "admin") return next(new HttpError(403, "forbidden"));
  next();
}
