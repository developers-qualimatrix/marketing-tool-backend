import { z } from "zod";

import { SOCIAL_PROVIDERS } from "../types/social-account";
import { SOCIAL_POST_STATUSES } from "../types/social-post";
import { mongoIdSchema } from "./common.validators";

const metadataSchema = z.record(z.string(), z.unknown()).optional();

export const socialBusinessParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const socialAccountParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    accountId: mongoIdSchema,
  })
  .strict();

export const socialPostParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    postId: mongoIdSchema,
  })
  .strict();

export const socialPostListQuerySchema = z
  .object({
    status: z.enum(SOCIAL_POST_STATUSES).optional(),
  })
  .strict();

export const createSocialAccountSchema = z
  .object({
    provider: z.enum(SOCIAL_PROVIDERS),
    providerAccountId: z.string().trim().min(2).max(160),
    accessToken: z.string().trim().min(10),
    refreshToken: z.string().trim().min(10),
    tokenExpiresAt: z.coerce.date().nullable().optional(),
    metadata: metadataSchema,
  })
  .strict();

export const updateSocialAccountTokensSchema = z
  .object({
    accessToken: z.string().trim().min(10),
    refreshToken: z.string().trim().min(10),
    tokenExpiresAt: z.coerce.date().nullable().optional(),
    metadata: metadataSchema,
  })
  .strict();

const socialPostDateSchema = z.coerce.date();
const editableSocialPostStatusSchema = z.enum(["Draft", "Scheduled"]);

export const createSocialPostSchema = z
  .object({
    accountId: mongoIdSchema,
    content: z.string().trim().min(1).max(5_000),
    mediaUrls: z.array(z.string().url()).max(10).optional(),
    scheduledAt: socialPostDateSchema.optional(),
    status: editableSocialPostStatusSchema.default("Draft"),
    metadata: metadataSchema,
  })
  .strict();

export const updateSocialPostSchema = z
  .object({
    accountId: mongoIdSchema.optional(),
    content: z.string().trim().min(1).max(5_000).optional(),
    mediaUrls: z.array(z.string().url()).max(10).optional(),
    scheduledAt: socialPostDateSchema.optional(),
    status: editableSocialPostStatusSchema.optional(),
    metadata: metadataSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
