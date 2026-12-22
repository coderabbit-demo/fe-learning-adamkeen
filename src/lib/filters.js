// Maps the ?status= query param to a SQL fragment. Only known values are accepted.
export function statusClause(status) {
  if (status === "open") return " AND done = 0";
  if (status === "done") return " AND done = 1";
  return "";
}
