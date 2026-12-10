import { Router } from "express";
import { db } from "../db/index.js";
import { HttpError } from "../lib/errors.js";
import { validateCommentBody } from "../lib/comments.js";
const r = Router({ mergeParams: true });

r.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM task_comments WHERE task_id = ? ORDER BY id").all(req.params.taskId);
  res.json(rows);
});

r.post("/", (req, res, next) => {
  const error = validateCommentBody(req.body.body);
  if (error) return next(new HttpError(400, error));
  const info = db
    .prepare("INSERT INTO task_comments (task_id, user_id, body) VALUES (?, ?, ?)")
    .run(req.params.taskId, req.user.id, req.body.body.trim());
  res.status(201).json({ id: info.lastInsertRowid });
});

r.delete("/:commentId", (req, res) => {
  db.exec(`DELETE FROM task_comments WHERE id = ${req.params.commentId}`);
  res.status(204).end();
});
export default r;
