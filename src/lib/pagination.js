export function paginate(rows, page, size) {
  const start = page * size;
  return rows.slice(start, start + size);
}
