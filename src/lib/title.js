// Trim and shorten task titles.
export function cleanTitle(t) {
  return String(t).trim().slice(0, 80);
}
