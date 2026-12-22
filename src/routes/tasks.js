import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { parseSearchParams, buildSearchQuery } from "../lib/search.js";
import { rateLimit } from "../middleware/rateLimit.js";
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
export default r;
