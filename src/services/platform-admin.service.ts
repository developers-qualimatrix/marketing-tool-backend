import { AppError } from "../common/errors";
import {
  serializeBusiness,
  serializeCompany,
  serializeRoleMapping,
  serializeUser,
} from "../common/serializers";
import type { Permission, ScopedRole } from "../common/permissions";
import { businessRepository } from "../repositories/business.repository";
import { companyRepository } from "../repositories/company.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";
import { teamService } from "./team.service";

interface InvitePlatformAccessInput {
  businessId: string;
  email: string;
  role: ScopedRole;
  permissions?: Permission[];
}

interface UpdatePlatformAccessInput {
  role?: ScopedRole;
  permissions?: Permission[];
  status?: "active" | "revoked";
}

interface UpdateBusinessOnboardingInput {
  action: "approve" | "reopen";
  status?: "active" | "inactive";
}

const onboardingStatusWeight = {
  pending: 0,
  completed: 1,
} as const;

const accessStatusWeight = {
  invited: 0,
  active: 1,
  revoked: 2,
} as const;

const buildAccessRecord = async (roleMappingId: string) => {
  const roleMapping = await roleMappingRepository.findById(roleMappingId);

  if (!roleMapping) {
    throw AppError.notFound("Role mapping not found");
  }

  const [user, company, business] = await Promise.all([
    roleMapping.userId ? userRepository.findById(roleMapping.userId) : null,
    companyRepository.findById(roleMapping.companyId),
    businessRepository.findById(roleMapping.businessId),
  ]);

  if (!company || !business) {
    throw AppError.notFound("Role mapping tenant context was not found");
  }

  return {
    roleMapping: serializeRoleMapping(roleMapping),
    user: user ? serializeUser(user) : null,
    company: serializeCompany(company),
    business: serializeBusiness(business),
  };
};

export const platformAdminService = {
  listOnboardingQueue: async () => {
    const [companies, businesses, roleMappings] = await Promise.all([
      companyRepository.findAll(250),
      businessRepository.findAll(1_000),
      roleMappingRepository.findAll(5_000),
    ]);

    const companiesById = new Map(
      companies.map((company) => [company.id.toString(), company]),
    );
    const roleMappingsByBusinessId = roleMappings.reduce<
      Map<string, typeof roleMappings>
    >((accumulator, roleMapping) => {
      const businessId = roleMapping.businessId.toString();
      const existing = accumulator.get(businessId) ?? [];
      existing.push(roleMapping);
      accumulator.set(businessId, existing);
      return accumulator;
    }, new Map());

    const items = businesses
      .map((business) => {
        const company = companiesById.get(business.companyId.toString());

        if (!company) {
          return null;
        }

        const memberships =
          roleMappingsByBusinessId.get(business.id.toString()) ?? [];
        const ownerCount = memberships.filter(
          (membership) =>
            membership.role === "business_owner" && membership.status === "active",
        ).length;
        const pendingInviteCount = memberships.filter(
          (membership) => membership.status === "invited",
        ).length;
        const onboardingStatus = business.onboardingCompletedAt
          ? "completed"
          : "pending";

        return {
          company: serializeCompany(company),
          business: serializeBusiness(business),
          onboardingStatus,
          ownerCount,
          pendingInviteCount,
          requestedAt: business.createdAt,
        };
      })
      .filter(
        (
          item,
        ): item is {
          company: ReturnType<typeof serializeCompany>;
          business: ReturnType<typeof serializeBusiness>;
          onboardingStatus: "pending" | "completed";
          ownerCount: number;
          pendingInviteCount: number;
          requestedAt: Date;
        } => Boolean(item),
      )
      .sort((left, right) => {
        const statusDelta =
          onboardingStatusWeight[left.onboardingStatus] -
          onboardingStatusWeight[right.onboardingStatus];

        if (statusDelta !== 0) {
          return statusDelta;
        }

        return right.requestedAt.getTime() - left.requestedAt.getTime();
      })
      .map((item) => ({
        ...item,
        requestedAt: item.requestedAt,
      }));

    return {
      items,
      count: items.length,
    };
  },

  updateBusinessOnboarding: async (
    businessId: string,
    input: UpdateBusinessOnboardingInput,
  ) => {
    const business = await businessRepository.findById(businessId);

    if (!business) {
      throw AppError.notFound("Business not found");
    }

    if (input.action === "approve") {
      const roleMappings = await roleMappingRepository.findByBusinessId(businessId);
      const invitedOwners = roleMappings.filter(
        (roleMapping) =>
          roleMapping.role === "business_owner" && roleMapping.status === "invited",
      );

      await Promise.all(
        invitedOwners.map(async (roleMapping) => {
          await roleMappingRepository.updateById(roleMapping.id, {
            status: "active",
            acceptedAt: new Date(),
            inviteTokenHash: null,
            inviteExpiresAt: null,
          });

          if (roleMapping.userId) {
            await userRepository.updateById(roleMapping.userId, {
              status: "active",
            });
          }
        }),
      );
    }

    const updatedBusiness = await businessRepository.updateById(businessId, {
      onboardingCompletedAt:
        input.action === "approve" ? new Date() : null,
      ...(input.status ? { status: input.status } : {}),
    });

    if (!updatedBusiness) {
      throw AppError.notFound("Business not found");
    }

    return serializeBusiness(updatedBusiness);
  },

  listAccessAssignments: async () => {
    const [roleMappings, companies, businesses] = await Promise.all([
      roleMappingRepository.findAll(5_000),
      companyRepository.findAll(250),
      businessRepository.findAll(1_000),
    ]);

    const userIds = roleMappings
      .map((roleMapping) => roleMapping.userId?.toString())
      .filter((userId): userId is string => Boolean(userId));
    const hydratedUsers =
      userIds.length > 0 ? await userRepository.findByIds(userIds) : [];
    const usersById = new Map(hydratedUsers.map((user) => [user.id, user]));
    const companiesById = new Map(
      companies.map((company) => [company.id.toString(), company]),
    );
    const businessesById = new Map(
      businesses.map((business) => [business.id.toString(), business]),
    );

    const items = roleMappings
      .map((roleMapping) => {
        const company = companiesById.get(roleMapping.companyId.toString());
        const business = businessesById.get(roleMapping.businessId.toString());

        if (!company || !business) {
          return null;
        }

        return {
          roleMapping: serializeRoleMapping(roleMapping),
          user:
            roleMapping.userId &&
            usersById.get(roleMapping.userId.toString())
              ? serializeUser(usersById.get(roleMapping.userId.toString())!)
              : null,
          company: serializeCompany(company),
          business: serializeBusiness(business),
          sortUpdatedAt: roleMapping.updatedAt.getTime(),
        };
      })
      .filter(
        (
          item,
        ): item is {
          roleMapping: ReturnType<typeof serializeRoleMapping>;
          user: ReturnType<typeof serializeUser> | null;
          company: ReturnType<typeof serializeCompany>;
          business: ReturnType<typeof serializeBusiness>;
          sortUpdatedAt: number;
        } => Boolean(item),
      )
      .sort((left, right) => {
        const statusDelta =
          accessStatusWeight[left.roleMapping.status as keyof typeof accessStatusWeight] -
          accessStatusWeight[right.roleMapping.status as keyof typeof accessStatusWeight];

        if (statusDelta !== 0) {
          return statusDelta;
        }

        return right.sortUpdatedAt - left.sortUpdatedAt;
      })
      .map(({ sortUpdatedAt: _sortUpdatedAt, ...item }) => item);

    return {
      items,
      count: items.length,
    };
  },

  inviteAccessAssignment: async (
    invitedByUserId: string,
    input: InvitePlatformAccessInput,
  ) =>
    teamService.inviteTeamMember(input.businessId, invitedByUserId, {
      email: input.email,
      role: input.role,
      permissions: input.permissions,
    }),

  updateAccessAssignment: async (
    roleMappingId: string,
    input: UpdatePlatformAccessInput,
  ) => {
    const roleMapping = await roleMappingRepository.findById(roleMappingId);

    if (!roleMapping) {
      throw AppError.notFound("Role mapping not found");
    }

    await teamService.updateRoleMapping(
      roleMapping.businessId.toString(),
      roleMappingId,
      input,
    );

    return buildAccessRecord(roleMappingId);
  },
};
