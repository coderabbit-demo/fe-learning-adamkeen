export function daysUntil(dateString) {
  return Math.ceil((new Date(dateString) - Date.now()) / 86400000);
}
