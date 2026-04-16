import { z } from "zod";

import {
  PERMISSIONS,
  ROLE_MAPPING_STATUSES,
  SCOPED_ROLES,
} from "../common/permissions";
import { emailSchema, mongoIdSchema } from "./common.validators";

export const companyAccessParamsSchema = z
  .object({
    companyId: mongoIdSchema,
  })
  .strict();

export const companyAccessRoleMappingParamsSchema = z
  .object({
    companyId: mongoIdSchema,
    roleMappingId: mongoIdSchema,
  })
  .strict();

export const inviteCompanyAccessSchema = z
  .object({
    email: emailSchema,
    role: z.enum(SCOPED_ROLES),
    permissions: z.array(z.enum(PERMISSIONS)).optional(),
    businessIds: z.array(mongoIdSchema).min(1).max(100),
  })
  .strict();

export const updateCompanyAccessSchema = z
  .object({
    role: z.enum(SCOPED_ROLES).optional(),
    permissions: z.array(z.enum(PERMISSIONS)).optional(),
    status: z.enum([ROLE_MAPPING_STATUSES[1], ROLE_MAPPING_STATUSES[2]]).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
