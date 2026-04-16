import { z } from "zod";

export const mongoIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ObjectId");

export const emailSchema = z.string().trim().toLowerCase().email();
