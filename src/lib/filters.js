// Maps the ?status= query param to a SQL fragment. Only known values are accepted.
export function statusClause(status) {
  if (status === "open") return " AND done = 0";
  if (status === "done") return " AND done = 1";
  return "";
}

// Case-insensitive title search, escaped so % and _ in the query are literal.
export function searchClause(q) {
  if (typeof q !== "string" || !q.trim()) return { sql: "", params: [] };
  const escaped = q.trim().replace(/[\\%_]/g, (c) => `\\${c}`);
  return { sql: " AND title LIKE ? ESCAPE '\\'", params: [`%${escaped}%`] };
}
