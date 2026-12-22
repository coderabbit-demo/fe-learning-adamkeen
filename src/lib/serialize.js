// Public shape of a task in API v2.
export function serializeTask(row) {
  return {
    id: row.id,
    title: row.title,
    status: row.done ? "done" : "open",
  };
}

export function paginate(rows, limit) {
  const page = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? page[page.length - 1].id : null;
  return { items: page.map(serializeTask), nextCursor };
}
