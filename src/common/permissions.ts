export const PLATFORM_ROLES = ["platform_admin"] as const;
export const SCOPED_ROLES = ["business_owner", "team_member"] as const;
export const ROLE_MAPPING_STATUSES = ["invited", "active", "revoked"] as const;

export const PERMISSIONS = [
  "company:read",
  "company:update",
  "business:read",
  "business:update",
  "team:view",
  "team:invite",
  "team:assign_role",
  "lead:view",
  "lead:update",
  "lead:import",
  "page:view",
  "page:manage",
  "campaign:view",
  "campaign:manage",
  "social:view",
  "social:manage",
  "analytics:view",
] as const;

export type PlatformRole = (typeof PLATFORM_ROLES)[number];
export type ScopedRole = (typeof SCOPED_ROLES)[number];
export type RoleMappingStatus = (typeof ROLE_MAPPING_STATUSES)[number];
export type Permission = (typeof PERMISSIONS)[number];

export const DEFAULT_ROLE_PERMISSIONS: Record<ScopedRole, Permission[]> = {
  business_owner: [...PERMISSIONS],
  team_member: [
    "business:read",
    "team:view",
    "lead:view",
    "page:view",
    "campaign:view",
    "social:view",
    "analytics:view",
  ],
};

export const resolveRolePermissions = (
  role: ScopedRole,
  permissions?: Permission[],
) => {
  if (role === "business_owner") {
    return [...DEFAULT_ROLE_PERMISSIONS.business_owner];
  }

  return permissions?.length
    ? Array.from(new Set(permissions))
    : [...DEFAULT_ROLE_PERMISSIONS.team_member];
};
