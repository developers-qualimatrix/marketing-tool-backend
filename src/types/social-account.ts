import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const SOCIAL_PROVIDERS = ["facebook", "linkedin", "instagram", "twitter"] as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export interface SocialAccountRecord extends BusinessScopedDocumentFields {
  provider: SocialProvider;
  providerAccountId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: Date | null;
}

export interface CreateSocialAccountInput {
  businessId: Types.ObjectId | string;
  provider: SocialProvider;
  providerAccountId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt?: Date | null;
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}

export interface DecryptedSocialAccount {
  id: string;
  businessId: string;
  provider: SocialProvider;
  providerAccountId: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}
