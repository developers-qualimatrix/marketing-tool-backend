import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const CAMPAIGN_STATUSES = ["Draft", "Active", "Completed"] as const;
export const CAMPAIGN_CHANNELS = [
  "google_ads",
  "facebook_ads",
  "linkedin_ads",
] as const;

export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
export type CampaignChannel = (typeof CAMPAIGN_CHANNELS)[number];

export interface CampaignRecord extends BusinessScopedDocumentFields {
  name: string;
  goal: string;
  budget: number;
  spentAmount: number;
  startDate: Date;
  endDate: Date | null;
  status: CampaignStatus;
  channels: CampaignChannel[];
}

export interface CreateCampaignInput {
  businessId: Types.ObjectId | string;
  name: string;
  goal: string;
  budget: number;
  spentAmount?: number;
  startDate: Date;
  endDate?: Date | null;
  status: CampaignStatus;
  channels: CampaignChannel[];
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}
