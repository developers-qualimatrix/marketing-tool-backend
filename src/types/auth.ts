import type {
  Permission,
  PlatformRole,
  RoleMappingStatus,
  ScopedRole,
} from "../common/permissions";

export interface AuthMembership {
  roleMappingId: string;
  companyId: string;
  businessId: string;
  role: ScopedRole;
  permissions: Permission[];
  status: RoleMappingStatus;
}

export interface AuthContext {
  userId: string;
  email: string;
  globalRoles: PlatformRole[];
  hasPlatformAdminAccess: boolean;
  accessibleCompanyIds: string[];
  accessibleBusinessIds: string[];
  memberships: AuthMembership[];
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  globalRoles: PlatformRole[];
}
