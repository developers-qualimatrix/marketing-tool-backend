import { z } from 'zod';

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    phone: z.string().optional(),
    status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED']).default('NEW'),
    score: z.number().min(0).max(100).default(0),
    source: z.string().optional(),
  }),
});

export const updateLeadSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED']).optional(),
    score: z.number().min(0).max(100).optional(),
    source: z.string().optional(),
  }),
  params: z.object({
    id: z.string().min(24, 'Invalid Lead ID format'),
  }),
});
