import { z } from 'zod';

export const updateBusinessSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    settings: z.object({
        googleAnalyticsId: z.string().optional(),
    }).optional(),
  }),
  params: z.object({
    id: z.string().min(24, 'Invalid Business ID format'),
  }),
});
