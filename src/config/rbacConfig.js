// Roles and permissions mirrored from the backend (app/core/roles.py).
// The server remains the authority; this map only decides which controls to show.

export const ROLE = {
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
}

export const ALL_ROLES = Object.values(ROLE)
export const ADMIN_ROLES = [ROLE.ADMIN, ROLE.SUPER_ADMIN]

export const PERMISSION = {
  USER_READ: 'user:read',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_BAN: 'user:ban',
  ROLE_ASSIGN: 'role:assign',
  ROLE_REVOKE: 'role:revoke',
  LIST_READ_ALL: 'list:read:all',
  LIST_UPDATE_ALL: 'list:update:all',
  LIST_DELETE_ALL: 'list:delete:all',
  ITEM_READ_ALL: 'item:read:all',
  ITEM_UPDATE_ALL: 'item:update:all',
  ITEM_DELETE_ALL: 'item:delete:all',
  DATA_RESTORE: 'data:restore',
  DATA_PURGE: 'data:purge',
  CONFIG_READ: 'config:read',
  CONFIG_UPDATE: 'config:update',
  AUDIT_READ: 'audit:read',
  AUDIT_EXPORT: 'audit:export',
}

const ADMIN_PERMISSIONS = [
  PERMISSION.USER_READ,
  PERMISSION.USER_CREATE,
  PERMISSION.USER_UPDATE,
  PERMISSION.USER_BAN,
  PERMISSION.LIST_READ_ALL,
  PERMISSION.LIST_UPDATE_ALL,
  PERMISSION.LIST_DELETE_ALL,
  PERMISSION.ITEM_READ_ALL,
  PERMISSION.ITEM_UPDATE_ALL,
  PERMISSION.ITEM_DELETE_ALL,
  PERMISSION.DATA_RESTORE,
  PERMISSION.AUDIT_READ,
  PERMISSION.AUDIT_EXPORT,
  PERMISSION.CONFIG_READ,
]

export const ROLE_PERMISSIONS = {
  [ROLE.USER]: [],
  [ROLE.MODERATOR]: [PERMISSION.LIST_READ_ALL, PERMISSION.ITEM_READ_ALL, PERMISSION.AUDIT_READ],
  [ROLE.ADMIN]: ADMIN_PERMISSIONS,
  [ROLE.SUPER_ADMIN]: Object.values(PERMISSION),
}

// Backend rule: super admins may assign any role; admins only user/moderator.
export const ASSIGNABLE_ROLES = {
  [ROLE.SUPER_ADMIN]: ALL_ROLES,
  [ROLE.ADMIN]: [ROLE.USER, ROLE.MODERATOR],
  [ROLE.MODERATOR]: [],
  [ROLE.USER]: [],
}

export const can = (role, permission) => (ROLE_PERMISSIONS[role] ?? []).includes(permission)
export const canAssignRole = (actorRole, targetRole) =>
  (ASSIGNABLE_ROLES[actorRole] ?? []).includes(targetRole)
export const isAdmin = (role) => ADMIN_ROLES.includes(role)
