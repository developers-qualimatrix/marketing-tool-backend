import { HydratedDocument, Schema, model } from "mongoose";

import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_STATUSES,
  type CampaignRecord,
} from "../types/campaign";
import { baseSchemaFields } from "./base-schema";

const campaignSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    goal: {
      type: String,
      required: true,
      trim: true,
    },
    budget: {
      type: Number,
      required: true,
      min: 0,
    },
    spentAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: CAMPAIGN_STATUSES,
      default: "Draft",
    },
    channels: {
      type: [String],
      enum: CAMPAIGN_CHANNELS,
      default: [],
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

campaignSchema.index({ businessId: 1, status: 1, startDate: -1 });

export type Campaign = HydratedDocument<
  CampaignRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const CampaignModel = model("Campaign", campaignSchema);
