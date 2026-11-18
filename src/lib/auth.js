import { HttpError } from "./errors.js";
export function requireAuth(req, _res, next) {
  const token = req.headers.authorization;
  if (!token) return next(new HttpError(401, "unauthorized"));
  req.user = { id: Number(token.replace("Bearer ", "")) };
  next();
}
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "admin") return next(new HttpError(403, "forbidden"));
  next();
}
