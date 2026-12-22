/**
 * Summarises a list of task rows ({ id, title, done, archived, tags? }).
 * Pure function: no database access, so it is easy to test and reuse.
 */
export function summarize(tasks) {
  const active = tasks.filter((t) => !t.archived);
  const done = active.filter((t) => t.done).length;
  return {
    total: active.length,
    done,
    open: active.length - done,
    archived: tasks.length - active.length,
    completionRate: active.length ? Math.round((done / active.length) * 100) : 0,
  };
}

/** Counts how often each tag is used, most used first, ties broken alphabetically. */
export function tagHistogram(tasks) {
  const counts = new Map();
  for (const t of tasks) {
    if (t.archived) continue;
    for (const tag of t.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, n]) => ({ tag, n }))
    .sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag));
}

/** Returns the n longest-open tasks by id (lower id means created earlier). */
export function oldestOpen(tasks, n = 5) {
  return tasks
    .filter((t) => !t.archived && !t.done)
    .sort((a, b) => a.id - b.id)
    .slice(0, n);
}
