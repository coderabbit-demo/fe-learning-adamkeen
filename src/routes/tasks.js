import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { paginate, serializeTask } from "../lib/serialize.js";
const r = Router();
r.use(requireAuth);

// GET /tasks?limit=20&cursor=<last id>  ->  { items: [...], nextCursor }
r.get("/", (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const cursor = Number(req.query.cursor) || 0;
  const rows = db
    .prepare("SELECT * FROM tasks WHERE user_id = ? AND id > ? ORDER BY id LIMIT ?")
    .all(req.user.id, cursor, limit + 1);
  res.json(paginate(rows, limit));
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ task: serializeTask(row) });
});
export default r;
