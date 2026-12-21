// Role -> permission map for team workspaces.
// owner: everything. admin: manage tasks and members. member: own tasks. viewer: read only.
export const ROLE_PERMISSIONS = {
  owner: ["task:read", "task:create", "task:update", "task:delete", "member:manage", "team:delete"],
  admin: ["task:read", "task:create", "task:update", "task:delete", "member:manage"],
  member: ["task:read", "task:create", "task:update"],
  viewer: ["task:read"],
};

export function can(role, permission) {
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
}

export function isValidRole(role) {
  return Object.hasOwn(ROLE_PERMISSIONS, role);
}
