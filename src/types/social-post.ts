import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const SOCIAL_POST_STATUSES = [
  "Draft",
  "Scheduled",
  "Published",
  "Failed",
] as const;

export type SocialPostStatus = (typeof SOCIAL_POST_STATUSES)[number];

export interface SocialPostRecord extends BusinessScopedDocumentFields {
  accountId: Types.ObjectId;
  content: string;
  mediaUrls: string[];
  scheduledAt: Date;
  status: SocialPostStatus;
}

export interface CreateSocialPostInput {
  businessId: Types.ObjectId | string;
  accountId: Types.ObjectId | string;
  content: string;
  mediaUrls: string[];
  scheduledAt: Date;
  status: SocialPostStatus;
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}

export interface SocialPublishingJobData {
  postId: string;
}
