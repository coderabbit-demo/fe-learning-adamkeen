// Normalises task titles before they are stored.
export function normalizeTitle(title) {
  return title.trim().replace(/\s+/g, " ").slice(0, 80);
}
