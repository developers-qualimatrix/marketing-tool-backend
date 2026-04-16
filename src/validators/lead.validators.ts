import { z } from "zod";

import { LEAD_SOURCES, LEAD_STATUSES } from "../types/lead";
import { emailSchema, mongoIdSchema } from "./common.validators";

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((value) => value ?? "");

const optionalMetadataSchema = z.record(z.string(), z.unknown()).optional();
const tagSchema = z.string().trim().min(1).max(50);

export const leadRouteParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const leadIdParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    leadId: mongoIdSchema,
  })
  .strict();

export const leadCapturePayloadSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: emailSchema,
    phone: optionalTrimmedString,
    status: z.enum(LEAD_STATUSES).optional(),
    tags: z.array(tagSchema).max(25).optional(),
    assignedToUserId: mongoIdSchema.nullable().optional(),
    metadata: optionalMetadataSchema,
  })
  .passthrough();

export const leadListQuerySchema = z
  .object({
    status: z.enum(LEAD_STATUSES).optional(),
    source: z.enum(LEAD_SOURCES).optional(),
    assignedToUserId: mongoIdSchema.optional(),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict();

export const updateLeadSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    email: emailSchema.optional(),
    phone: z.string().trim().max(40).optional(),
    status: z.enum(LEAD_STATUSES).optional(),
    tags: z.array(tagSchema).max(25).optional(),
    assignedToUserId: mongoIdSchema.nullable().optional(),
    metadata: optionalMetadataSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export const pageLeadSubmissionParamsSchema = z
  .object({
    pageId: mongoIdSchema,
  })
  .strict();

export const csvLeadUploadParamsSchema = leadRouteParamsSchema;

export const csvLeadRowSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: emailSchema,
  phone: optionalTrimmedString,
  status: z.enum(LEAD_STATUSES).optional(),
  tags: z.string().trim().optional(),
});
