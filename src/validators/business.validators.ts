import { z } from "zod";

import { emailSchema, mongoIdSchema } from "./common.validators";

const brandingSchema = z
  .object({
    logoUrl: z.string().url().nullable().optional(),
    primaryColor: z.string().trim().nullable().optional(),
    secondaryColor: z.string().trim().nullable().optional(),
  })
  .strict();

export const businessParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const updateBusinessSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    primaryContactEmail: emailSchema.optional(),
    status: z.enum(["active", "inactive"]).optional(),
    branding: brandingSchema.optional(),
    configuration: z.record(z.string(), z.unknown()).optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
