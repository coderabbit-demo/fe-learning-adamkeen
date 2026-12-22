// WIP: reminders for tasks that are close to their due date.
// TODO: tasks have no due_date column yet (see feature/task-overdue-check).
// TODO: decide how reminders are delivered (email vs webhook).
export function dueSoon(tasks, now = Date.now(), windowMs = 24 * 60 * 60 * 1000) {
  return tasks.filter((t) => t.due_date && Date.parse(t.due_date) - now <= windowMs);
}
