// Helpers that turn a list of tasks into text for the CLI and dashboards.
export function countOpen(tasks) {
  return tasks.filter((t) => !t.done).length;
}

export function summarize(tasks) {
  const open = countOpen(tasks);
  return `${open} open, ${tasks.length - open} done`;
}

export function formatList(tasks) {
  return tasks.map((t) => `[${t.done ? "x" : " "}] ${t.title}`).join("\n");
}
