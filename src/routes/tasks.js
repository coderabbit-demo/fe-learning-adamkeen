import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { statusClause } from "../lib/filters.js";
const r = Router();
r.use(requireAuth);

// GET /tasks?status=open|done  (omit for all)
r.get("/", (req, res) => {
  const rows = db
    .prepare(`SELECT * FROM tasks WHERE user_id = ?${statusClause(req.query.status)} ORDER BY id DESC`)
    .all(req.user.id);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid, title: title.trim(), done: 0 });
});

r.patch("/:id", (req, res, next) => {
  const { done } = req.body;
  if (typeof done !== "boolean") return next(new HttpError(400, "done must be true or false"));
  const info = db
    .prepare("UPDATE tasks SET done = ? WHERE id = ? AND user_id = ?")
    .run(done ? 1 : 0, Number(req.params.id), req.user.id);
  if (!info.changes) return next(new HttpError(404, "task not found"));
  res.json({ ok: true });
});
export default r;
