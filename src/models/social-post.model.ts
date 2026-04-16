import { HydratedDocument, Schema, model } from "mongoose";

import {
  SOCIAL_POST_STATUSES,
  type SocialPostRecord,
} from "../types/social-post";
import { baseSchemaFields } from "./base-schema";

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
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

socialPostSchema.index({ businessId: 1, status: 1, scheduledAt: 1 });

export type SocialPost = HydratedDocument<
  SocialPostRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const SocialPostModel = model("SocialPost", socialPostSchema);
