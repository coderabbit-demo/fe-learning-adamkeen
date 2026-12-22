/**
 * Minimal in-memory audit trail. Each entry records who did what to which
 * resource. Swap `sink` for a persistent writer when one is needed.
 */
const ACTIONS = new Set(["create", "update", "delete", "archive", "export"]);

export function createAuditLog({ now = () => new Date().toISOString(), limit = 1000 } = {}) {
  const entries = [];
  return {
    record(userId, action, resource, resourceId) {
      if (!ACTIONS.has(action)) throw new Error(`unknown audit action: ${action}`);
      const entry = { at: now(), userId, action, resource, resourceId };
      entries.push(entry);
      if (entries.length > limit) entries.shift();
      return entry;
    },
    forUser(userId) {
      return entries.filter((e) => e.userId === userId);
    },
    forResource(resource, resourceId) {
      return entries.filter((e) => e.resource === resource && e.resourceId === resourceId);
    },
    recent(n = 20) {
      return entries.slice(-n).reverse();
    },
    get size() {
      return entries.length;
    },
  };
}
