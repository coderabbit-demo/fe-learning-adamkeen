import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth, requirePermission } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { teamScope } from "../middleware/teamScope.js";
const r = Router();
r.use(requireAuth);
r.use(teamScope);

r.get("/", requirePermission("task:read"), (req, res) => {
  const rows = db.prepare("SELECT * FROM tasks WHERE team_id = ?").all(req.teamId);
  res.json(rows);
});

r.post("/", requirePermission("task:create"), (req, res, next) => {
  const { title } = req.body;
  if (typeof title !== "string" || !title.trim()) return next(new HttpError(400, "title required"));
  const info = db
    .prepare("INSERT INTO tasks (user_id, team_id, title) VALUES (?, ?, ?)")
    .run(req.user.id, req.teamId, title.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});

r.patch("/:id", requirePermission("task:update"), (req, res, next) => {
  const { done } = req.body;
  const info = db
    .prepare("UPDATE tasks SET done = ? WHERE id = ? AND team_id = ?")
    .run(done ? 1 : 0, Number(req.params.id), req.teamId);
  if (!info.changes) return next(new HttpError(404, "task not found"));
  res.json({ ok: true });
});

r.delete("/:id", requirePermission("task:delete"), (req, res) => {
  db.prepare("DELETE FROM tasks WHERE id = ? AND team_id = ?").run(Number(req.params.id), req.teamId);
  res.status(204).end();
});
export default r;
