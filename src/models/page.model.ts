import { HydratedDocument, Schema, model } from "mongoose";

import type { PageRecord } from "../types/page";
import { baseSchemaFields } from "./base-schema";

const pageSchema = new Schema(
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
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    htmlContent: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

pageSchema.index(
  { businessId: 1, slug: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

export type Page = HydratedDocument<
  PageRecord & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const PageModel = model("Page", pageSchema);
