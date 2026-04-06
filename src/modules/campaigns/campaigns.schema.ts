import { z } from 'zod';

export const createCampaignSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    type: z.enum(['EMAIL', 'SOCIAL', 'ADS', 'REFERRAL']),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']).default('DRAFT'),
    budget: z.number().min(0).optional(),
  }),
});

export const updateCampaignSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    type: z.enum(['EMAIL', 'SOCIAL', 'ADS', 'REFERRAL']).optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']).optional(),
    budget: z.number().min(0).optional(),
  }),
  params: z.object({
    id: z.string().min(24, 'Invalid Campaign ID format'),
  }),
});
