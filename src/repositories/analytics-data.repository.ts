import { Types } from "mongoose";

import { AnalyticsDataModel } from "../models/analytics-data.model";
import type { UpsertAnalyticsSnapshotInput } from "../types/analytics-data";

export const analyticsDataRepository = {
  findLatestDashboardSnapshot: (businessId: string | Types.ObjectId) =>
    AnalyticsDataModel.findOne({
      businessId,
      scope: "dashboard",
      deletedAt: null,
    }).sort({ snapshotDate: -1 }),

  upsertDashboardSnapshot: (payload: UpsertAnalyticsSnapshotInput) =>
    AnalyticsDataModel.findOneAndUpdate(
      {
        businessId: payload.businessId,
        snapshotDate: payload.snapshotDate,
        scope: payload.scope,
        deletedAt: null,
      },
      {
        $set: {
          metrics: payload.metrics,
          schemaVersion: payload.schemaVersion ?? 1,
          metadata: payload.metadata ?? {},
          deletedAt: payload.deletedAt ?? null,
        },
      },
      {
        new: true,
        upsert: true,
      },
    ),
};
