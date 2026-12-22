import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import comments from "./comments.js";
const r = Router();
r.use(requireAuth);
r.use("/:taskId/comments", comments);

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
export default r;
