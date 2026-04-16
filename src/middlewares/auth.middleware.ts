import type { NextFunction, Request, Response } from "express";

import { AppError } from "../common/errors";
import type { Permission, ScopedRole } from "../common/permissions";
import { verifyAccessToken } from "../common/jwt";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";

const getBearerToken = (authorizationHeader?: string) => {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw AppError.unauthorized("Bearer token is required");
  }

  return authorizationHeader.slice("Bearer ".length).trim();
};

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const token = getBearerToken(req.headers.authorization);
    const payload = verifyAccessToken(token);
    const user = await userRepository.findById(payload.sub);

    if (!user || user.status !== "active") {
      throw AppError.unauthorized("Active user session required");
    }

    const roleMappings = await roleMappingRepository.findActiveByUserId(user.id);
    const memberships = roleMappings.map((roleMapping) => ({
      roleMappingId: roleMapping.id,
      companyId: roleMapping.companyId.toString(),
      businessId: roleMapping.businessId.toString(),
      role: roleMapping.role,
      permissions: roleMapping.permissions,
      status: roleMapping.status,
    }));

    req.auth = {
      userId: user.id,
      email: user.email,
      globalRoles: user.globalRoles,
      hasPlatformAdminAccess: user.globalRoles.includes("platform_admin"),
      memberships,
      accessibleCompanyIds: Array.from(
        new Set(memberships.map((membership) => membership.companyId)),
      ),
      accessibleBusinessIds: Array.from(
        new Set(memberships.map((membership) => membership.businessId)),
      ),
    };

    next();
  } catch (error) {
    next(error);
  }
};

interface BusinessAccessOptions {
  roles?: ScopedRole[];
  permissions?: Permission[];
  allowPlatformAdmin?: boolean;
}

interface CompanyAccessOptions {
  permissions?: Permission[];
  allowPlatformAdmin?: boolean;
}

export const authorizeBusinessAccess =
  ({
    roles,
    permissions,
    allowPlatformAdmin = true,
  }: BusinessAccessOptions = {}) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(AppError.unauthorized("Authentication required"));
    }

    if (allowPlatformAdmin && req.auth.hasPlatformAdminAccess) {
      return next();
    }

    const businessId = req.params.businessId;

    if (!businessId) {
      return next(AppError.badRequest("businessId route param is required"));
    }

    const memberships = req.auth.memberships.filter(
      (membership) => membership.businessId === businessId,
    );

    if (!memberships.length) {
      return next(AppError.forbidden("You do not have access to this business"));
    }

    if (roles?.length && !memberships.some((membership) => roles.includes(membership.role))) {
      return next(AppError.forbidden("Your role does not allow this action"));
    }

    if (
      permissions?.length &&
      !memberships.some((membership) =>
        permissions.every((permission) => membership.permissions.includes(permission)),
      )
    ) {
      return next(AppError.forbidden("You are missing required permissions"));
    }

    return next();
  };

export const authorizeCompanyAccess =
  ({
    permissions,
    allowPlatformAdmin = true,
  }: CompanyAccessOptions = {}) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(AppError.unauthorized("Authentication required"));
    }

    if (allowPlatformAdmin && req.auth.hasPlatformAdminAccess) {
      return next();
    }

    const companyId = req.params.companyId;

    if (!companyId) {
      return next(AppError.badRequest("companyId route param is required"));
    }

    const memberships = req.auth.memberships.filter(
      (membership) => membership.companyId === companyId,
    );

    if (!memberships.length) {
      return next(AppError.forbidden("You do not have access to this company"));
    }

    if (
      permissions?.length &&
      !memberships.some((membership) =>
        permissions.every((permission) => membership.permissions.includes(permission)),
      )
    ) {
      return next(AppError.forbidden("You are missing required permissions"));
    }

    return next();
  };

export const authorizePlatformAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (!req.auth) {
    return next(AppError.unauthorized("Authentication required"));
  }

  if (!req.auth.hasPlatformAdminAccess) {
    return next(AppError.forbidden("Platform administrator access is required"));
  }

  return next();
};
