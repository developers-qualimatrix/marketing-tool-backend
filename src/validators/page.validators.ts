import { z } from "zod";

import { mongoIdSchema } from "./common.validators";
import { pageLeadSubmissionParamsSchema } from "./lead.validators";

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const metadataSchema = z.record(z.string(), z.unknown()).optional();

export { pageLeadSubmissionParamsSchema };

export const businessPageParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const pageParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    pageId: mongoIdSchema,
  })
  .strict();

export const publicPageParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    slug: slugSchema,
  })
  .strict();

export const createPageSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema.optional(),
    htmlContent: z.string().trim().min(1),
    isActive: z.boolean().optional(),
    metadata: metadataSchema,
  })
  .strict();

export const updatePageSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: slugSchema.optional(),
    htmlContent: z.string().trim().min(1).optional(),
    isActive: z.boolean().optional(),
    metadata: metadataSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
