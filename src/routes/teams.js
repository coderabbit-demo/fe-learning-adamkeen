import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth, requirePermission } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { isValidRole } from "../lib/permissions.js";
import { teamScope } from "../middleware/teamScope.js";

const r = Router();
r.use(requireAuth);

r.post("/", (req, res, next) => {
  const { name } = req.body;
  if (typeof name !== "string" || !name.trim()) return next(new HttpError(400, "name required"));
  const info = db.prepare("INSERT INTO teams (name, owner_id) VALUES (?, ?)").run(name.trim(), req.user.id);
  db.prepare("INSERT INTO team_members (team_id, user_id, role) VALUES (?, ?, 'owner')").run(
    info.lastInsertRowid,
    req.user.id
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

r.get("/members", teamScope, (req, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, m.role FROM team_members m
       JOIN users u ON u.id = m.user_id WHERE m.team_id = ?`
    )
    .all(req.teamId);
  res.json(rows);
});

r.post("/members", teamScope, requirePermission("member:manage"), (req, res, next) => {
  const { userId, role = "member" } = req.body;
  if (!Number.isInteger(userId)) return next(new HttpError(400, "userId required"));
  if (!isValidRole(role)) return next(new HttpError(400, "invalid role"));
  db.prepare("INSERT OR REPLACE INTO team_members (team_id, user_id, role) VALUES (?, ?, ?)").run(
    req.teamId,
    userId,
    role
  );
  res.status(201).json({ ok: true });
});

r.delete("/members/:userId", teamScope, requirePermission("member:manage"), (req, res) => {
  db.prepare("DELETE FROM team_members WHERE team_id = ? AND user_id = ?").run(
    req.teamId,
    Number(req.params.userId)
  );
  res.status(204).end();
});

export default r;
