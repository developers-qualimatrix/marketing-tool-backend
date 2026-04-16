import { HydratedDocument, Schema, model } from "mongoose";

import { LEAD_SOURCES, LEAD_STATUSES, type LeadRecord } from "../types/lead";
import { baseSchemaFields } from "./base-schema";

const leadSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "New",
    },
    source: {
      type: String,
      enum: LEAD_SOURCES,
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    assignedToUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

leadSchema.index({ businessId: 1, createdAt: -1 });
leadSchema.index({ businessId: 1, status: 1, assignedToUserId: 1 });

export type Lead = HydratedDocument<
  LeadRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const LeadModel = model("Lead", leadSchema);
