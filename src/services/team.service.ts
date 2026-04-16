import { appConfig } from "../common/config";
import { AppError } from "../common/errors";
import {
  resolveRolePermissions,
  type Permission,
  type ScopedRole,
} from "../common/permissions";
import { serializeRoleMapping, serializeUser } from "../common/serializers";
import { generateInviteToken } from "../common/token";
import { businessRepository } from "../repositories/business.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";

interface InviteTeamMemberInput {
  email: string;
  role: ScopedRole;
  permissions?: Permission[];
}

interface UpdateRoleMappingInput {
  role?: ScopedRole;
  permissions?: Permission[];
  status?: "active" | "revoked";
}

export const teamService = {
  listTeamMembers: async (businessId: string) => {
    const business = await businessRepository.findById(businessId);

    if (!business) {
      throw AppError.notFound("Business not found");
    }

    const roleMappings = await roleMappingRepository.findByBusinessId(businessId);
    const userIds = roleMappings
      .map((roleMapping) => roleMapping.userId?.toString())
      .filter((userId): userId is string => Boolean(userId));
    const users = await userRepository.findByIds(userIds);
    const usersById = new Map(users.map((user) => [user.id, user]));

    return {
      businessId,
      team: roleMappings.map((roleMapping) => ({
        ...serializeRoleMapping(roleMapping),
        user:
          roleMapping.userId && usersById.get(roleMapping.userId.toString())
            ? serializeUser(usersById.get(roleMapping.userId.toString())!)
            : null,
      })),
    };
  },

  inviteTeamMember: async (
    businessId: string,
    invitedByUserId: string,
    input: InviteTeamMemberInput,
  ) => {
    const business = await businessRepository.findById(businessId);

    if (!business) {
      throw AppError.notFound("Business not found");
    }

    const existingRoleMapping = await roleMappingRepository.findByBusinessIdAndEmail(
      businessId,
      input.email,
    );

    if (existingRoleMapping?.status === "active") {
      throw AppError.conflict("This user already has access to the business");
    }

    const existingUser = await userRepository.findByEmail(input.email);
    const inviteToken = generateInviteToken();
    const inviteExpiresAt = new Date(
      Date.now() + appConfig.security.inviteTokenTtlHours * 60 * 60 * 1000,
    );

    const permissions = resolveRolePermissions(input.role, input.permissions);

    const roleMapping = existingRoleMapping
      ? await roleMappingRepository.updateById(existingRoleMapping.id, {
          userId: existingUser?.id ?? null,
          companyId: business.companyId,
          businessId: business.id,
          invitedEmail: input.email,
          role: input.role,
          permissions,
          status: "invited",
          invitedByUserId,
          inviteTokenHash: inviteToken.hashedToken,
          inviteExpiresAt,
          acceptedAt: null,
        })
      : await roleMappingRepository.create({
          userId: existingUser?.id ?? null,
          companyId: business.companyId,
          businessId: business.id,
          invitedEmail: input.email,
          role: input.role,
          permissions,
          status: "invited",
          invitedByUserId,
          inviteTokenHash: inviteToken.hashedToken,
          inviteExpiresAt,
          acceptedAt: null,
        });

    if (!roleMapping) {
      throw AppError.badRequest("Unable to create business invite");
    }

    return {
      inviteToken: inviteToken.rawToken,
      inviteExpiresAt,
      roleMapping: serializeRoleMapping(roleMapping),
    };
  },

  updateRoleMapping: async (
    businessId: string,
    roleMappingId: string,
    input: UpdateRoleMappingInput,
  ) => {
    const roleMapping = await roleMappingRepository.findByIdAndBusinessId(
      roleMappingId,
      businessId,
    );

    if (!roleMapping) {
      throw AppError.notFound("Role mapping not found");
    }

    const nextRole = input.role ?? roleMapping.role;
    const nextStatus = input.status ?? roleMapping.status;
    const nextPermissions = resolveRolePermissions(nextRole, input.permissions ?? roleMapping.permissions);

    if (
      roleMapping.role === "business_owner" &&
      (nextRole !== "business_owner" || nextStatus !== "active")
    ) {
      const ownerCount = await roleMappingRepository.countActiveBusinessOwners(businessId);

      if (ownerCount <= 1) {
        throw AppError.badRequest(
          "Each business must retain at least one active business owner",
        );
      }
    }

    const updatedRoleMapping = await roleMappingRepository.updateById(roleMappingId, {
      role: nextRole,
      status: nextStatus,
      permissions: nextPermissions,
    });

    if (!updatedRoleMapping) {
      throw AppError.notFound("Role mapping not found");
    }

    return serializeRoleMapping(updatedRoleMapping);
  },
};
