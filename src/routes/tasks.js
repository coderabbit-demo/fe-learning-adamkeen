import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { parsePagination, buildPageMeta } from "../lib/pagination.js";
const r = Router();
r.use(requireAuth);

r.get("/", (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const { total } = db.prepare("SELECT COUNT(*) AS total FROM tasks WHERE user_id = ?").get(req.user.id);
  const rows = db
    .prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY id LIMIT ? OFFSET ?")
    .all(req.user.id, limit, offset);
  res.json({ items: rows, page: buildPageMeta(total, limit, offset) });
});

r.post("/", (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});
export default r;
