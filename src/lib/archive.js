// Archiving: soft-hide finished tasks without deleting them.
import { db } from "../db/index.js";

export function archiveTask(userId, taskId) {
  const info = db
    .prepare("UPDATE tasks SET archived = 1 WHERE id = ? AND user_id = ?")
    .run(taskId, userId);
  return info.changes > 0;
}

export function listArchived(userId) {
  return db
    .prepare("SELECT * FROM tasks WHERE user_id = ? AND archived = 1 ORDER BY id DESC")
    .all(userId);
}

export function exportTasks(userId) {
  const tasks = db.prepare("SELECT * FROM tasks WHERE user_id = ?").all(userId);
  const tagStmt = db.prepare("SELECT tag FROM task_tags WHERE task_id = ?");
  return tasks.map((t) => ({ ...t, tags: tagStmt.all(t.id).map((r) => r.tag) }));
}
