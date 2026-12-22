/**
 * Formats a task's completion state for display.
 *
 * @example
 * formatStatus({ done: 1 }); // "Done"
 * formatStatus({ done: 0 }); // "Open"
 *
 * @param {{ done: number }} task
 * @returns {string}
 */
export function formatStatus(task) {
  return task.done ? "Done" : "Open";
}
