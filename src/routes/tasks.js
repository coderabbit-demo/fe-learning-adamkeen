import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth, requireAdmin } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { parseSearchParams, buildSearchQuery } from "../lib/search.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { archiveTask, listArchived, exportTasks } from "../lib/archive.js";
const r = Router();
r.use(requireAuth);

r.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(req.user.id);
  res.json(rows);
});

r.get("/search", rateLimit({ max: 30 }), (req, res) => {
  const params = parseSearchParams(req.query);
  const rows = db.prepare(buildSearchQuery(req.user.id, params)).all();
  res.json({ count: rows.length, results: rows });
});

r.get("/tags", (req, res) => {
  const rows = db
    .prepare(
      `SELECT tg.tag, COUNT(*) AS n FROM task_tags tg
       JOIN tasks t ON t.id = tg.task_id WHERE t.user_id = ? GROUP BY tg.tag ORDER BY n DESC`
    )
    .all(req.user.id);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});

r.post("/:id/tags", (req, res, next) => {
  const { tag } = req.body;
  if (typeof tag !== "string" || !tag.trim()) return next(new HttpError(400, "tag required"));
  db.prepare("INSERT INTO task_tags (task_id, tag) VALUES (?, ?)").run(req.params.id, tag.trim().toLowerCase());
  res.status(201).json({ ok: true });
});

r.post("/:id/archive", (req, res, next) => {
  const ok = archiveTask(req.user.id, Number(req.params.id));
  if (!ok) return next(new HttpError(404, "task not found"));
  res.json({ ok: true });
});

r.get("/archived", (req, res) => {
  res.json(listArchived(req.user.id));
});

// Full export is expensive, so it gets a much tighter limit than search.
r.get("/export", rateLimit({ max: 5 }), (req, res) => {
  res.json(exportTasks(req.user.id));
});

// Admins can hard-delete any task.
r.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM task_tags WHERE task_id = ?").run(req.params.id);
  db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  res.status(204).end();
});
export default r;
