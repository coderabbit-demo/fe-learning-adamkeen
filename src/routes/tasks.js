import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
const r = Router();
r.use(requireAuth);

r.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(req.user.id);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Mark a task as done (or not done)
r.patch("/:id/done", (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) return next(new HttpError(400, "invalid id"));
  const done = req.body.done === false ? 0 : 1;
  const info = db.prepare("UPDATE tasks SET done = ? WHERE id = ? AND user_id = ?").run(done, id, req.user.id);
  if (info.changes === 0) return next(new HttpError(404, "task not found"));
  res.json(db.prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?").get(id, req.user.id));
});

// Delete one of the caller's tasks
r.delete("/:id", (req, res, next) => {
  const id = parseId(req.params.id);
  if (id === null) return next(new HttpError(400, "invalid id"));
  const info = db.prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?").run(id, req.user.id);
  if (info.changes === 0) return next(new HttpError(404, "task not found"));
  res.status(204).end();
});

export default r;
