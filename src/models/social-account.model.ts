import { HydratedDocument, Schema, model } from "mongoose";

import {
  SOCIAL_PROVIDERS,
  type SocialAccountRecord,
} from "../types/social-account";
import { baseSchemaFields } from "./base-schema";

const socialAccountSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: SOCIAL_PROVIDERS,
      required: true,
    },
    providerAccountId: {
      type: String,
      required: true,
      trim: true,
    },
    accessToken: {
      type: String,
      required: true,
      trim: true,
    },
    refreshToken: {
      type: String,
      required: true,
      trim: true,
    },
    tokenExpiresAt: {
      type: Date,
      default: null,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

socialAccountSchema.index(
  { businessId: 1, provider: 1, providerAccountId: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

export type SocialAccount = HydratedDocument<
  SocialAccountRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const SocialAccountModel = model("SocialAccount", socialAccountSchema);
