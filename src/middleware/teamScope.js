import { db } from "../db/index.js";
import { HttpError } from "../lib/errors.js";

// Resolves the active team from the x-team-id header and loads the caller's membership.
// Must run after requireAuth.
export function teamScope(req, _res, next) {
  const teamId = Number(req.headers["x-team-id"]);
  if (!teamId) return next(new HttpError(400, "x-team-id header required"));
  const membership = db
    .prepare("SELECT team_id, user_id, role FROM team_members WHERE team_id = ? AND user_id = ?")
    .get(teamId, req.user.id);
  if (!membership) return next(new HttpError(403, "not a member of this team"));
  req.teamId = teamId;
  req.membership = membership;
  next();
}
