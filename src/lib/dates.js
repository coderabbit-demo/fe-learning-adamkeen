/**
 * Returns true when a task's due date is earlier than the given time.
 * Tasks with no due date, or an unparseable one, are never overdue.
 */
export function isOverdue(dueDate, now = new Date()) {
  if (!dueDate) return false;
  return new Date(dueDate).getTime() < now.getTime();
}
