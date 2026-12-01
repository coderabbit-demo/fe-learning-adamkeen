import { Router } from "express";
import { db } from "../db/index.js";

const r = Router();

r.get("/", (_req, res) => {
  res.json(db.prepare("SELECT * FROM users").all());
});

r.post("/", (req, res) => {
  const { email, name, role } = req.body;
  const info = db
    .prepare("INSERT INTO users (email, name, role) VALUES (?, ?, ?)")
    .run(email, name, role || "user");
  res.status(201).json({ id: info.lastInsertRowid });
});

export default r;
