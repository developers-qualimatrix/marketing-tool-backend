import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const SOCIAL_POST_STATUSES = [
  "Draft",
  "Scheduled",
  "Published",
  "Failed",
] as const;

export type SocialPostStatus = (typeof SOCIAL_POST_STATUSES)[number];

export interface EngagementMetrics {
  likes: number;
  shares: number;
  comments: number;
  impressions: number;
  clicks: number;
}

export const EMPTY_ENGAGEMENT: EngagementMetrics = {
  likes: 0,
  shares: 0,
  comments: 0,
  impressions: 0,
  clicks: 0,
};

export interface SocialPostRecord extends BusinessScopedDocumentFields {
  accountId: Types.ObjectId;
  content: string;
  mediaUrls: string[];
  scheduledAt: Date;
  status: SocialPostStatus;
  providerPostId: string | null;
  publishedAt: Date | null;
  engagement: EngagementMetrics;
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

export interface EngagementSyncJobData {
  postId: string;
}
