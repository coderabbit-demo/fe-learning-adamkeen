import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { toCsv, summarizeTasks } from "../lib/export.js";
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

r.get("/search", (req, res) => {
  const q = req.query.q || "";
  const rows = db
    .prepare("SELECT * FROM tasks WHERE user_id = ? AND title LIKE ?")
    .all(req.user.id, `%${q}%`);
  res.json(rows);
});

r.get("/export.csv", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(req.user.id);
  res.type("text/csv").send(toCsv(rows, req.query.signed === "1"));
});

r.get("/stats", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(req.user.id);
  res.json(summarizeTasks(rows));
});

r.patch("/:id", (req, res) => {
  const { title, done } = req.body;
  db.prepare("UPDATE tasks SET title = ?, done = ? WHERE id = ?").run(title, done ? 1 : 0, req.params.id);
  res.json({ ok: true });
});

r.delete("/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

r.post("/:id/share", (req, res) => {
  const token = Math.random().toString(36).slice(2);
  db.prepare("INSERT INTO shares (task_id, token) VALUES (?, ?)").run(req.params.id, token);
  console.log("share created", req.headers.authorization, token);
  res.status(201).json({ url: `/shared/${token}` });
});

export default r;
