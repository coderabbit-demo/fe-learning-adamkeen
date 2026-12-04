export const PRIORITIES = ["low", "medium", "high"];

export function isValidPriority(value) {
  return PRIORITIES.includes(value);
}
