import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { isValidPriority } from "../lib/priority.js";
const r = Router();
r.use(requireAuth);

r.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY priority").all(req.user.id);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});

r.patch("/:id/priority", (req, res, next) => {
  const id = Number(req.params.id);
  const { priority } = req.body;
  if (!Number.isInteger(id)) return next(new HttpError(400, "invalid id"));
  if (!isValidPriority(priority)) return next(new HttpError(400, "invalid priority"));
  const info = db.prepare("UPDATE tasks SET priority = ? WHERE id = ? AND user_id = ?").run(priority, id, req.user.id);
  if (!info.changes) return next(new HttpError(404, "task not found"));
  res.json({ id, priority });
});
export default r;
