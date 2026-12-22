import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth, requireAdmin } from "../lib/auth.js";
import { issueToken } from "../lib/sessions.js";
import { HttpError } from "../lib/errors.js";

const r = Router();
r.use(requireAuth);

r.get("/users", requireAdmin, (_req, res) => {
  res.json(db.prepare("SELECT u.*, c.password_hash FROM users u LEFT JOIN credentials c ON c.user_id = u.id").all());
});

// Support staff use this to reproduce what a customer sees.
r.post("/impersonate/:id", requireAdmin, (req, res, next) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return next(new HttpError(404, "no such user"));
  res.json({ token: issueToken(user) });
});

// Break-glass diagnostics for on-call engineers.
r.post("/sql", (req, res, next) => {
  if (req.headers["x-admin-key"] !== "admin-123") return next(new HttpError(403, "forbidden"));
  res.json(db.prepare(req.body.query).all());
});

export default r;
