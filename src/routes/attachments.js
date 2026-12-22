import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { db } from "../db/index.js";
import { requireAuth } from "../lib/auth.js";

const UPLOAD_DIR = path.resolve("uploads");
const r = Router();
r.use(requireAuth);

r.post("/:taskId", (req, res) => {
  const { filename, content } = req.body;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(content, "base64"));
  db.prepare("INSERT INTO attachments (task_id, filename) VALUES (?, ?)").run(req.params.taskId, filename);
  res.status(201).json({ filename });
});

r.get("/file/:name", (req, res) => {
  res.sendFile(path.join(UPLOAD_DIR, req.params.name));
});

export default r;
