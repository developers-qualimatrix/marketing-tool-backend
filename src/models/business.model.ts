import { HydratedDocument, Schema, Types, model } from "mongoose";

import { baseSchemaFields } from "./base-schema";

const businessBrandingSchema = new Schema(
  {
    logoUrl: {
      type: String,
      default: null,
    },
    primaryColor: {
      type: String,
      default: null,
    },
    secondaryColor: {
      type: String,
      default: null,
    },
  },
  {
    _id: false,
  },
);

const BUSINESS_STATUSES = ["active", "inactive"] as const;

const businessSchema = new Schema(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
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
    primaryContactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: BUSINESS_STATUSES,
      default: "active",
    },
    branding: {
      type: businessBrandingSchema,
      default: {},
    },
    configuration: {
      type: Map,
      of: Schema.Types.Mixed,
      default: {},
    },
    onboardingCompletedAt: {
      type: Date,
      default: null,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

businessSchema.index(
  { companyId: 1, slug: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

type InferBusiness = {
  companyId: Types.ObjectId;
  name: string;
  slug: string;
  primaryContactEmail: string;
  status: (typeof BUSINESS_STATUSES)[number];
  branding: {
    logoUrl: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
  };
  configuration: Map<string, unknown>;
  onboardingCompletedAt: Date | null;
  schemaVersion: number;
  metadata: Map<string, unknown>;
  deletedAt: Date | null;
};

export type Business = HydratedDocument<
  InferBusiness & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const BusinessModel = model("Business", businessSchema);
