import { z } from "zod";

import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_STATUSES,
} from "../types/campaign";
import { mongoIdSchema } from "./common.validators";

const metadataSchema = z.record(z.string(), z.unknown()).optional();

const campaignDateRangeSchema = z
  .object({
    startDate: z.coerce.date(),
    endDate: z.coerce.date().nullable().optional(),
  })
  .refine(
    (value) => !value.endDate || value.endDate >= value.startDate,
    {
      message: "endDate must be greater than or equal to startDate",
      path: ["endDate"],
    },
  );

export const campaignBusinessParamsSchema = z
  .object({
    businessId: mongoIdSchema,
  })
  .strict();

export const campaignParamsSchema = z
  .object({
    businessId: mongoIdSchema,
    campaignId: mongoIdSchema,
  })
  .strict();

export const campaignListQuerySchema = z
  .object({
    status: z.enum(CAMPAIGN_STATUSES).optional(),
  })
  .strict();

export const createCampaignSchema = z
  .object({
    name: z.string().trim().min(2).max(140),
    goal: z.string().trim().min(2).max(280),
    budget: z.coerce.number().nonnegative(),
    spentAmount: z.coerce.number().nonnegative().optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().nullable().optional(),
    status: z.enum(CAMPAIGN_STATUSES),
    channels: z.array(z.enum(CAMPAIGN_CHANNELS)).min(1).max(5),
    metadata: metadataSchema,
  })
  .strict()
  .superRefine((value, context) => {
    const result = campaignDateRangeSchema.safeParse({
      startDate: value.startDate,
      endDate: value.endDate,
    });

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        context.addIssue(issue);
      });
    }
  });

export const updateCampaignSchema = z
  .object({
    name: z.string().trim().min(2).max(140).optional(),
    goal: z.string().trim().min(2).max(280).optional(),
    budget: z.coerce.number().nonnegative().optional(),
    spentAmount: z.coerce.number().nonnegative().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().nullable().optional(),
    status: z.enum(CAMPAIGN_STATUSES).optional(),
    channels: z.array(z.enum(CAMPAIGN_CHANNELS)).min(1).max(5).optional(),
    metadata: metadataSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
