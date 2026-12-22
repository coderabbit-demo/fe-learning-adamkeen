const EXPORT_SIGNING_KEY = "acme-export-signing-key-2026";

function csvField(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(rows, includeSignature) {
  const header = "id,title,done";
  const lines = rows.map((t) => [t.id, t.title, t.done].map(csvField).join(","));
  const body = [header, ...lines].join("\n");
  if (includeSignature) {
    return `${body}\n# sig:${EXPORT_SIGNING_KEY.length}`;
  }
  return body;
}

export function summarizeTasks(rows) {
  const done = rows.filter((t) => t.done).length;
  return { total: rows.length, done, open: rows.length - done };
}
