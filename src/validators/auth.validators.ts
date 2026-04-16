import { z } from "zod";

import { emailSchema } from "./common.validators";

const brandingSchema = z
  .object({
    logoUrl: z.string().url().nullable().optional(),
    primaryColor: z.string().trim().nullable().optional(),
    secondaryColor: z.string().trim().nullable().optional(),
  })
  .strict();

const configurationSchema = z.record(z.string(), z.unknown());

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    email: emailSchema,
    password: z.string().min(8).max(128),
    companyName: z.string().trim().min(2).max(120),
    businessName: z.string().trim().min(2).max(120),
    companyBranding: brandingSchema.optional(),
    businessBranding: brandingSchema.optional(),
    companyConfiguration: configurationSchema.optional(),
    businessConfiguration: configurationSchema.optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(8).max(128),
  })
  .strict();

export const acceptInviteSchema = z
  .object({
    token: z.string().trim().min(20),
    firstName: z.string().trim().min(1).max(80).optional(),
    lastName: z.string().trim().min(1).max(80).optional(),
    password: z.string().min(8).max(128).optional(),
  })
  .strict();
