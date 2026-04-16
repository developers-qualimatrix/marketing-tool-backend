import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z
    .string()
    .min(1)
    .default("mongodb://127.0.0.1:27017/lucidmarketer"),
  REDIS_URL: z.string().min(1).default("redis://127.0.0.1:6379"),
  CRYPTO_SECRET_KEY_HEX: z
    .string()
    .regex(/^[a-fA-F0-9]{64}$/)
    .default(
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
    ),
  CRYPTO_IV_HEX: z
    .string()
    .regex(/^[a-fA-F0-9]{32}$/)
    .default("abcdef9876543210abcdef9876543210"),
  JWT_SECRET: z
    .string()
    .min(32)
    .default("change-this-secret-before-using-in-production"),
  JWT_EXPIRES_IN: z.string().min(2).default("7d"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  INVITE_TOKEN_TTL_HOURS: z.coerce.number().int().positive().default(72),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
});

const parsedEnv = envSchema.parse(process.env);

export const appConfig = {
  nodeEnv: parsedEnv.NODE_ENV,
  port: parsedEnv.PORT,
  mongoUri: parsedEnv.MONGODB_URI,
  redisUrl: parsedEnv.REDIS_URL,
  frontendUrl: parsedEnv.FRONTEND_URL,
  crypto: {
    secretKeyHex: parsedEnv.CRYPTO_SECRET_KEY_HEX,
    ivHex: parsedEnv.CRYPTO_IV_HEX,
  },
  jwt: {
    secret: parsedEnv.JWT_SECRET,
    expiresIn: parsedEnv.JWT_EXPIRES_IN,
  },
  security: {
    bcryptSaltRounds: parsedEnv.BCRYPT_SALT_ROUNDS,
    inviteTokenTtlHours: parsedEnv.INVITE_TOKEN_TTL_HOURS,
  },
} as const;
