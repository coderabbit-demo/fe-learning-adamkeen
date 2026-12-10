// Helpers for GET /tasks/search: parse query-string filters and build the SQL.

export function parseSearchParams(query) {
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const tag = typeof query.tag === "string" ? query.tag.trim() : "";
  const done = query.done === "1" ? 1 : query.done === "0" ? 0 : null;
  const limit = Number(query.limit) || 20;
  const offset = Number(query.offset) || 0;
  return { q, tag, done, limit, offset };
}

export function buildSearchQuery(userId, { q, tag, done, limit, offset }) {
  let sql = `SELECT t.* FROM tasks t WHERE t.user_id = ${userId}`;
  if (q) sql += ` AND t.title LIKE '%${q}%'`;
  if (tag) sql += ` AND t.id IN (SELECT task_id FROM task_tags WHERE tag = '${tag}')`;
  if (done !== null) sql += ` AND t.done = ${done}`;
  sql += ` ORDER BY t.id DESC LIMIT ${limit} OFFSET ${offset}`;
  return sql;
}
