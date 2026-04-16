import { appConfig } from "../common/config";
import { AppError } from "../common/errors";
import {
  resolveRolePermissions,
  type Permission,
  type ScopedRole,
} from "../common/permissions";
import {
  serializeBusiness,
  serializeCompany,
  serializeRoleMapping,
  serializeUser,
} from "../common/serializers";
import { generateInviteToken } from "../common/token";
import { businessRepository } from "../repositories/business.repository";
import { companyRepository } from "../repositories/company.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";
import { teamService } from "./team.service";

interface InviteCompanyAccessInput {
  email: string;
  role: ScopedRole;
  permissions?: Permission[];
  businessIds: string[];
}

interface UpdateCompanyAccessInput {
  role?: ScopedRole;
  permissions?: Permission[];
  status?: "active" | "revoked";
}

const accessStatusWeight = {
  invited: 0,
  active: 1,
  revoked: 2,
} as const;

const assertCompanyExists = async (companyId: string) => {
  const company = await companyRepository.findById(companyId);

  if (!company) {
    throw AppError.notFound("Company not found");
  }

  return company;
};

const hydrateCompanyAssignments = async (companyId: string) => {
  const [company, businesses, roleMappings] = await Promise.all([
    assertCompanyExists(companyId),
    businessRepository.findByCompanyId(companyId),
    roleMappingRepository.findByCompanyId(companyId),
  ]);

  const userIds = roleMappings
    .map((roleMapping) => roleMapping.userId?.toString())
    .filter((userId): userId is string => Boolean(userId));
  const users = userIds.length > 0 ? await userRepository.findByIds(userIds) : [];
  const usersById = new Map(users.map((user) => [user.id, user]));
  const businessesById = new Map(
    businesses.map((business) => [business.id.toString(), business]),
  );

  const items = roleMappings
    .map((roleMapping) => {
      const business = businessesById.get(roleMapping.businessId.toString());

      if (!business) {
        return null;
      }

      return {
        roleMapping: serializeRoleMapping(roleMapping),
        user:
          roleMapping.userId &&
          usersById.get(roleMapping.userId.toString())
            ? serializeUser(usersById.get(roleMapping.userId.toString())!)
            : null,
        business: serializeBusiness(business),
        updatedAtSort: roleMapping.updatedAt.getTime(),
      };
    })
    .filter(
      (
        item,
      ): item is {
        roleMapping: ReturnType<typeof serializeRoleMapping>;
        user: ReturnType<typeof serializeUser> | null;
        business: ReturnType<typeof serializeBusiness>;
        updatedAtSort: number;
      } => Boolean(item),
    )
    .sort((left, right) => {
      const statusDelta =
        accessStatusWeight[left.roleMapping.status as keyof typeof accessStatusWeight] -
        accessStatusWeight[right.roleMapping.status as keyof typeof accessStatusWeight];

      if (statusDelta !== 0) {
        return statusDelta;
      }

      return right.updatedAtSort - left.updatedAtSort;
    })
    .map(({ updatedAtSort: _updatedAtSort, ...item }) => ({
      ...item,
      company: serializeCompany(company),
    }));

  return {
    company: serializeCompany(company),
    businesses: businesses.map(serializeBusiness),
    items,
    count: items.length,
  };
};

export const companyAccessService = {
  listAssignments: async (companyId: string) => hydrateCompanyAssignments(companyId),

  inviteAssignments: async (
    companyId: string,
    invitedByUserId: string,
    input: InviteCompanyAccessInput,
  ) => {
    const [company, allBusinesses] = await Promise.all([
      assertCompanyExists(companyId),
      businessRepository.findByCompanyId(companyId),
    ]);

    const businessesById = new Map(
      allBusinesses.map((business) => [business.id.toString(), business]),
    );
    const targetBusinessIds = Array.from(new Set(input.businessIds));

    if (!targetBusinessIds.every((businessId) => businessesById.has(businessId))) {
      throw AppError.badRequest("All selected businesses must belong to this company");
    }

    const existingUser = await userRepository.findByEmail(input.email);
    const permissions = resolveRolePermissions(input.role, input.permissions);
    const inviteToken = generateInviteToken();
    const inviteExpiresAt = new Date(
      Date.now() + appConfig.security.inviteTokenTtlHours * 60 * 60 * 1000,
    );

    const roleMappings = await Promise.all(
      targetBusinessIds.map(async (businessId) => {
        const business = businessesById.get(businessId)!;
        const existingRoleMapping = await roleMappingRepository.findByBusinessIdAndEmail(
          businessId,
          input.email,
        );

        if (existingRoleMapping?.status === "active") {
          throw AppError.conflict(
            `${input.email} already has access to ${business.name}`,
          );
        }

        const payload = {
          userId: existingUser?.id ?? null,
          companyId: company.id,
          businessId: business.id,
          invitedEmail: input.email,
          role: input.role,
          permissions,
          status: "invited" as const,
          invitedByUserId,
          inviteTokenHash: inviteToken.hashedToken,
          inviteExpiresAt,
          acceptedAt: null,
        };

        return existingRoleMapping
          ? roleMappingRepository.updateById(existingRoleMapping.id, payload)
          : roleMappingRepository.create(payload);
      }),
    );

    return {
      inviteToken: inviteToken.rawToken,
      inviteExpiresAt,
      company: serializeCompany(company),
      businessIds: targetBusinessIds,
      roleMappings: roleMappings
        .filter((roleMapping) => Boolean(roleMapping))
        .map((roleMapping) => serializeRoleMapping(roleMapping!)),
    };
  },

  updateAssignment: async (
    companyId: string,
    roleMappingId: string,
    input: UpdateCompanyAccessInput,
  ) => {
    const roleMapping = await roleMappingRepository.findById(roleMappingId);

    if (!roleMapping || roleMapping.companyId.toString() !== companyId) {
      throw AppError.notFound("Role mapping not found");
    }

    await teamService.updateRoleMapping(
      roleMapping.businessId.toString(),
      roleMappingId,
      input,
    );

    const updatedAssignments = await hydrateCompanyAssignments(companyId);
    const updatedItem = updatedAssignments.items.find(
      (item) => item.roleMapping.id === roleMappingId,
    );

    if (!updatedItem) {
      throw AppError.notFound("Role mapping not found");
    }

    return updatedItem;
  },
};
