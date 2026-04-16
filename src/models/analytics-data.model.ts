import { HydratedDocument, Schema, model } from "mongoose";

import {
  ANALYTICS_SCOPES,
  type AnalyticsDataRecord,
} from "../types/analytics-data";
import { baseSchemaFields } from "./base-schema";

const analyticsDataSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    snapshotDate: {
      type: Date,
      required: true,
      index: true,
    },
    scope: {
      type: String,
      enum: ANALYTICS_SCOPES,
      default: "dashboard",
    },
    metrics: {
      type: Map,
      of: Schema.Types.Mixed,
      default: {},
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

analyticsDataSchema.index(
  { businessId: 1, snapshotDate: 1, scope: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

export type AnalyticsData = HydratedDocument<
  AnalyticsDataRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const AnalyticsDataModel = model("AnalyticsData", analyticsDataSchema);
