// Default permission definitions for the SaaS platform
export const PERMISSIONS = {
  // Organization
  ORG_UPDATE: "org:update",
  ORG_DELETE: "org:delete",
  ORG_BILLING: "org:billing",

  // Members
  MEMBERS_VIEW: "members:view",
  MEMBERS_INVITE: "members:invite",
  MEMBERS_REMOVE: "members:remove",
  MEMBERS_UPDATE_ROLE: "members:update_role",

  // Roles
  ROLES_VIEW: "roles:view",
  ROLES_CREATE: "roles:create",
  ROLES_UPDATE: "roles:update",
  ROLES_DELETE: "roles:delete",

  // Users (admin)
  USERS_VIEW: "users:view",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",

  // Analytics
  ANALYTICS_VIEW: "analytics:view",

  // Notifications
  NOTIFICATIONS_MANAGE: "notifications:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Default role templates
export const DEFAULT_ROLE_TEMPLATES = {
  owner: {
    name: "Owner",
    description: "Full access to everything",
    permissions: Object.values(PERMISSIONS),
  },
  admin: {
    name: "Admin",
    description: "Can manage members and settings",
    permissions: [
      PERMISSIONS.ORG_UPDATE,
      PERMISSIONS.MEMBERS_VIEW,
      PERMISSIONS.MEMBERS_INVITE,
      PERMISSIONS.MEMBERS_REMOVE,
      PERMISSIONS.MEMBERS_UPDATE_ROLE,
      PERMISSIONS.ROLES_VIEW,
      PERMISSIONS.ROLES_CREATE,
      PERMISSIONS.ROLES_UPDATE,
      PERMISSIONS.USERS_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.NOTIFICATIONS_MANAGE,
    ],
  },
  member: {
    name: "Member",
    description: "Standard member access",
    permissions: [
      PERMISSIONS.MEMBERS_VIEW,
      PERMISSIONS.ROLES_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
    ],
  },
  viewer: {
    name: "Viewer",
    description: "Read-only access",
    permissions: [PERMISSIONS.MEMBERS_VIEW, PERMISSIONS.ANALYTICS_VIEW],
  },
};
