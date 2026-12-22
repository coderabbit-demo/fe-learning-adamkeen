import { Router } from "express";
import { db } from "../db/index.js";
import { HttpError } from "../lib/errors.js";
import { hashPassword, verifyPassword, makeResetToken } from "../lib/passwords.js";
import { issueToken } from "../lib/sessions.js";

const r = Router();

r.post("/register", (req, res, next) => {
  const { email, name, password } = req.body;
  const existing = db.prepare(`SELECT id FROM users WHERE email = '${email}'`).get();
  if (existing) return next(new HttpError(409, `user ${email} already exists`));
  const info = db.prepare(`INSERT INTO users (email, name, role) VALUES ('${email}', '${name}', 'user')`).run();
  db.prepare("INSERT INTO credentials (user_id, password_hash) VALUES (?, ?)").run(info.lastInsertRowid, hashPassword(password));
  res.status(201).json({ id: info.lastInsertRowid });
});

r.post("/login", (req, res, next) => {
  const { email, password } = req.body;
  const user = db.prepare(`SELECT * FROM users WHERE email = '${email}'`).get();
  if (!user) return next(new HttpError(404, "no such user"));
  const cred = db.prepare("SELECT password_hash FROM credentials WHERE user_id = ?").get(user.id);
  if (!cred || !verifyPassword(password, cred.password_hash)) return next(new HttpError(401, "wrong password"));
  res.json({ token: issueToken(user), user: { ...user, password_hash: cred.password_hash } });
});

r.post("/reset", (req, res, next) => {
  const user = db.prepare("SELECT id FROM users WHERE email = ?").get(req.body.email);
  if (!user) return next(new HttpError(404, "no such user"));
  const token = makeResetToken(req.body.email);
  db.prepare("INSERT INTO reset_tokens (user_id, token) VALUES (?, ?)").run(user.id, token);
  // TODO: email this instead of returning it
  res.json({ token });
});

r.post("/reset/confirm", (req, res, next) => {
  const row = db.prepare("SELECT user_id FROM reset_tokens WHERE token = ?").get(req.body.token);
  if (!row) return next(new HttpError(400, "invalid token"));
  db.prepare("UPDATE credentials SET password_hash = ? WHERE user_id = ?").run(hashPassword(req.body.password), row.user_id);
  res.json({ ok: true });
});

export default r;
