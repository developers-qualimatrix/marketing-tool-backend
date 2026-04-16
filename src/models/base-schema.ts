import { Schema } from "mongoose";

export const baseSchemaFields = {
  schemaVersion: {
    type: Number,
    default: 1,
  },
  metadata: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {},
  },
  deletedAt: {
    type: Date,
    default: null,
  },
} as const;
