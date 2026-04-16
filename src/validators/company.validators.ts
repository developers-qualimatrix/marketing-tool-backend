import { z } from "zod";

import { emailSchema, mongoIdSchema } from "./common.validators";

const brandingSchema = z
  .object({
    logoUrl: z.string().url().nullable().optional(),
    primaryColor: z.string().trim().nullable().optional(),
    secondaryColor: z.string().trim().nullable().optional(),
  })
  .strict();

export const companyParamsSchema = z
  .object({
    companyId: mongoIdSchema,
  })
  .strict();

export const updateCompanySchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    primaryContactEmail: emailSchema.optional(),
    branding: brandingSchema.optional(),
    configuration: z.record(z.string(), z.unknown()).optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
