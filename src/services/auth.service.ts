import { companyRepository } from "../repositories/company.repository";
import { businessRepository } from "../repositories/business.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";
import { AppError } from "../common/errors";
import { buildUniqueSlug } from "../common/slug";
import { hashPassword, comparePassword } from "../common/password";
import {
  type Permission,
  resolveRolePermissions,
  type PlatformRole,
  type RoleMappingStatus,
  type ScopedRole,
} from "../common/permissions";
import { serializeBusiness, serializeCompany, serializeUser } from "../common/serializers";
import { signAccessToken } from "../common/jwt";
import { hashToken } from "../common/token";

interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName: string;
  businessName: string;
  companyBranding?: Record<string, string | null | undefined>;
  businessBranding?: Record<string, string | null | undefined>;
  companyConfiguration?: Record<string, unknown>;
  businessConfiguration?: Record<string, unknown>;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AcceptInviteInput {
  token: string;
  firstName?: string;
  lastName?: string;
  password?: string;
}

interface RegisterResponse {
  status: "pending_approval";
  message: string;
  company: ReturnType<typeof serializeCompany>;
  business: ReturnType<typeof serializeBusiness>;
}

const buildMemberships = (
  roleMappings: Array<{
    id?: string;
    _id?: { toString(): string } | string;
    companyId: { toString(): string } | string;
    businessId: { toString(): string } | string;
    role: ScopedRole;
    permissions: Permission[];
    status: RoleMappingStatus;
  }>,
) => {
  const memberships = roleMappings.map((roleMapping) => ({
    roleMappingId:
      roleMapping.id ??
      (typeof roleMapping._id === "string"
        ? roleMapping._id
        : roleMapping._id?.toString() ?? ""),
    companyId:
      typeof roleMapping.companyId === "string"
        ? roleMapping.companyId
        : roleMapping.companyId.toString(),
    businessId:
      typeof roleMapping.businessId === "string"
        ? roleMapping.businessId
        : roleMapping.businessId.toString(),
    role: roleMapping.role,
    permissions: roleMapping.permissions,
    status: roleMapping.status,
  }));

  return {
    memberships,
    accessibleCompanyIds: Array.from(
      new Set(memberships.map((membership) => membership.companyId)),
    ),
    accessibleBusinessIds: Array.from(
      new Set(memberships.map((membership) => membership.businessId)),
    ),
  };
};

const buildAuthResponse = async (user: {
  id?: string;
  _id?: { toString(): string } | string;
  email: string;
  firstName: string;
  lastName: string;
  globalRoles: PlatformRole[];
  status: string;
  lastLoginAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => {
  const userId =
    user.id ??
    (typeof user._id === "string" ? user._id : user._id?.toString() ?? "");
  const roleMappings = await roleMappingRepository.findActiveByUserId(userId);
  const authState = buildMemberships(roleMappings);
  const [accessibleCompanies, accessibleBusinesses] = await Promise.all([
    authState.accessibleCompanyIds.length
      ? companyRepository.findByIds(authState.accessibleCompanyIds)
      : [],
    authState.accessibleBusinessIds.length
      ? businessRepository.findByIds(authState.accessibleBusinessIds)
      : [],
  ]);

  return {
    accessToken: signAccessToken({
      sub: userId,
      email: user.email,
      globalRoles: user.globalRoles,
    }),
    user: serializeUser(user),
    auth: {
      globalRoles: user.globalRoles,
      hasPlatformAdminAccess: user.globalRoles.includes("platform_admin"),
      memberships: authState.memberships,
      accessibleCompanyIds: authState.accessibleCompanyIds,
      accessibleBusinessIds: authState.accessibleBusinessIds,
      accessibleCompanies: accessibleCompanies.map(serializeCompany),
      accessibleBusinesses: accessibleBusinesses.map(serializeBusiness),
    },
  };
};

export const authService = {
  register: async (input: RegisterInput): Promise<RegisterResponse> => {
    const existingUser = await userRepository.findByEmail(input.email);

    if (existingUser) {
      throw AppError.conflict("A user with this email already exists");
    }

    const companySlug = await buildUniqueSlug(input.companyName, async (candidate) =>
      Boolean(await companyRepository.findBySlug(candidate)),
    );

    const company = await companyRepository.create({
      name: input.companyName,
      slug: companySlug,
      primaryContactEmail: input.email,
      branding: input.companyBranding ?? {},
      configuration: input.companyConfiguration ?? {},
    });

    const businessSlug = await buildUniqueSlug(input.businessName, async (candidate) =>
      Boolean(await businessRepository.findBySlug(company.id, candidate)),
    );

    const business = await businessRepository.create({
      companyId: company.id,
      name: input.businessName,
      slug: businessSlug,
      primaryContactEmail: input.email,
      status: "inactive",
      branding: input.businessBranding ?? {},
      configuration: input.businessConfiguration ?? {},
      onboardingCompletedAt: null,
    });

    const user = await userRepository.create({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      passwordHash: await hashPassword(input.password),
      globalRoles: [],
      status: "invited",
    });

    await roleMappingRepository.create({
      userId: user.id,
      companyId: company.id,
      businessId: business.id,
      invitedEmail: input.email,
      role: "business_owner",
      permissions: resolveRolePermissions("business_owner"),
      status: "invited",
      acceptedAt: null,
    });

    return {
      status: "pending_approval",
      message:
        "Registration submitted. A super admin must approve your company before you can sign in.",
      company: serializeCompany(company),
      business: serializeBusiness(business),
    };
  },

  login: async (input: LoginInput) => {
    const user = await userRepository.findByEmail(input.email);

    if (!user) {
      throw AppError.unauthorized("Invalid email or password");
    }

    if (user.status === "invited") {
      throw AppError.forbidden(
        "Your company registration is pending super admin approval",
      );
    }

    if (user.status !== "active") {
      throw AppError.unauthorized("Invalid email or password");
    }

    const isPasswordValid = await comparePassword(input.password, user.passwordHash);

    if (!isPasswordValid) {
      throw AppError.unauthorized("Invalid email or password");
    }

    const updatedUser =
      (await userRepository.updateById(user.id, {
        lastLoginAt: new Date(),
      })) ?? user;

    return buildAuthResponse(updatedUser);
  },

  acceptInvite: async (input: AcceptInviteInput) => {
    const roleMappings = await roleMappingRepository.findPendingInvitesByTokenHash(
      hashToken(input.token),
    );

    if (!roleMappings.length) {
      throw AppError.badRequest("This invite link is invalid");
    }

    if (
      roleMappings.some(
        (roleMapping) =>
          !roleMapping.inviteExpiresAt || roleMapping.inviteExpiresAt < new Date(),
      )
    ) {
      throw AppError.badRequest("This invite link has expired");
    }

    const primaryRoleMapping = roleMappings[0];
    let user = await userRepository.findByEmail(primaryRoleMapping.invitedEmail);

    if (!user) {
      if (!input.firstName || !input.lastName || !input.password) {
        throw AppError.badRequest(
          "firstName, lastName, and password are required for new invited users",
        );
      }

      user = await userRepository.create({
        email: primaryRoleMapping.invitedEmail,
        firstName: input.firstName,
        lastName: input.lastName,
        passwordHash: await hashPassword(input.password),
        globalRoles: [],
        status: "active",
      });
    } else if (user.status !== "active") {
      user =
        (await userRepository.updateById(user.id, {
          status: "active",
        })) ?? user;
    }

    await Promise.all(
      roleMappings.map((roleMapping) =>
        roleMappingRepository.updateById(roleMapping.id, {
          userId: user.id,
          status: "active",
          acceptedAt: new Date(),
          inviteTokenHash: null,
          inviteExpiresAt: null,
          permissions: resolveRolePermissions(
            roleMapping.role,
            roleMapping.permissions,
          ),
        }),
      ),
    );

    return buildAuthResponse(user);
  },

  me: async (userId: string) => {
    const user = await userRepository.findById(userId);

    if (!user || user.status !== "active") {
      throw AppError.unauthorized("Active user session required");
    }

    return buildAuthResponse(user);
  },
};
