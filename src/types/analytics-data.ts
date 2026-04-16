import type { Types } from "mongoose";

import type { BusinessScopedDocumentFields } from "./persistence";

export const ANALYTICS_SCOPES = ["dashboard"] as const;

export type AnalyticsScope = (typeof ANALYTICS_SCOPES)[number];

export interface AnalyticsDataRecord extends BusinessScopedDocumentFields {
  snapshotDate: Date;
  scope: AnalyticsScope;
  metrics: Map<string, unknown>;
}

export interface UpsertAnalyticsSnapshotInput {
  businessId: Types.ObjectId | string;
  snapshotDate: Date;
  scope: AnalyticsScope;
  metrics: Record<string, unknown>;
  schemaVersion?: number;
  metadata?: Record<string, unknown>;
  deletedAt?: Date | null;
}
