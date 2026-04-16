import type { Types } from "mongoose";

export interface BusinessScopedDocumentFields {
  businessId: Types.ObjectId;
  schemaVersion: number;
  metadata: Map<string, unknown>;
  deletedAt: Date | null;
}
