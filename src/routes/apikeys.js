import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";

const r = Router();
r.use(requireAuth);

r.post("/", (req, res) => {
  const key = "ak_" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  db.prepare("INSERT INTO api_keys (user_id, key, label) VALUES (?, ?, ?)").run(req.user.id, key, req.body.label || "default");
  res.status(201).json({ key });
});

r.get("/", (req, res) => {
  res.json(db.prepare("SELECT id, key, label FROM api_keys WHERE user_id = ?").all(req.user.id));
});

r.delete("/:id", (req, res) => {
  db.prepare(`DELETE FROM api_keys WHERE id = ${req.params.id}`).run();
  res.status(204).end();
});

export default r;
