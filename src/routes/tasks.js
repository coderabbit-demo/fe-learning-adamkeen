import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { notifyTaskCreated } from "../lib/webhook.js";
const r = Router();
r.use(requireAuth);

r.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(req.user.id);
  res.json(rows);
});

r.post("/", async (req, res, next) => {
  const { title, webhookUrl } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db.prepare("INSERT INTO tasks (user_id, title) VALUES (?, ?)").run(req.user.id, title.trim());
  if (webhookUrl) await notifyTaskCreated(webhookUrl, { id: info.lastInsertRowid, title: title.trim() });
  res.status(201).json({ id: info.lastInsertRowid });
});
export default r;
