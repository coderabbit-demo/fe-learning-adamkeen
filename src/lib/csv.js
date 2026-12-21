import { db } from "../db/index.js";

// Builds a CSV of the caller's tasks, optionally filtered by title text.
export function tasksToCsv(userId, search = "") {
  const rows = db
    .prepare(`SELECT id, title, done FROM tasks WHERE user_id = ${userId} AND title LIKE '%${search}%'`)
    .all();
  const lines = rows.map((r) => `${r.id},${r.title},${r.done}`);
  return ["id,title,done", ...lines].join("\n");
}
