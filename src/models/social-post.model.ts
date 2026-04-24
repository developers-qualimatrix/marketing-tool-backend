import { HydratedDocument, Schema, model } from "mongoose";

import {
  SOCIAL_POST_STATUSES,
  type SocialPostRecord,
} from "../types/social-post";
import { baseSchemaFields } from "./base-schema";

const engagementSchema = new Schema(
  {
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { _id: false },
);

const socialPostSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    accountId: {
      type: Schema.Types.ObjectId,
      ref: "SocialAccount",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    mediaUrls: {
      type: [String],
      default: [],
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: SOCIAL_POST_STATUSES,
      default: "Draft",
    },
    providerPostId: {
      type: String,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    engagement: {
      type: engagementSchema,
      default: () => ({
        likes: 0,
        shares: 0,
        comments: 0,
        impressions: 0,
        clicks: 0,
      }),
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

socialPostSchema.index({ businessId: 1, status: 1, scheduledAt: 1 });
socialPostSchema.index({ status: 1, publishedAt: -1 });

export type SocialPost = HydratedDocument<
  SocialPostRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const SocialPostModel = model("SocialPost", socialPostSchema);
