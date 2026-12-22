import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { statusClause, searchClause } from "../lib/filters.js";
import { parseDone } from "../lib/validation.js";
const r = Router();
r.use(requireAuth);

// GET /tasks?status=open|done&q=text  (omit both for all)
r.get("/", (req, res) => {
  const search = searchClause(req.query.q);
  const rows = db
    .prepare(`SELECT * FROM tasks WHERE user_id = ?${statusClause(req.query.status)}${search.sql} ORDER BY id DESC`)
    .all(req.user.id, ...search.params);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid, title: title.trim(), done: 0 });
});

r.patch("/:id", (req, res, next) => {
  let done;
  try {
    done = parseDone(req.body.done);
  } catch (err) {
    return next(err);
  }
  const info = db
    .prepare("UPDATE tasks SET done = ? WHERE id = ? AND user_id = ?")
    .run(done ? 1 : 0, Number(req.params.id), req.user.id);
  if (!info.changes) return next(new HttpError(404, "task not found"));
  res.json({ ok: true });
});

// DELETE /tasks/completed  removes the caller's finished tasks
r.delete("/completed", (req, res) => {
  const info = db.prepare("DELETE FROM tasks WHERE user_id = ? AND done = 1").run(req.user.id);
  res.json({ removed: info.changes });
});
export default r;
