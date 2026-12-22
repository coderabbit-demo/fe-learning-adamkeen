/**
 * Returns true when a task's due date is earlier than the given time.
 * Tasks with no due date, or an unparseable one, are never overdue.
 */
export function isOverdue(dueDate, now = new Date()) {
  if (!dueDate) return false;
  return new Date(dueDate).getTime() < now.getTime();
}

/**
 * Returns true when a task is due within the next few days but is not overdue yet.
 */
export function isDueSoon(dueDate, withinDays = 3, now = new Date()) {
  if (!dueDate || isOverdue(dueDate, now)) return false;
  const due = new Date(dueDate).getTime();
  return due - now.getTime() <= withinDays * 24 * 60 * 60 * 1000;
}
