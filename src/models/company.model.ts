import { HydratedDocument, Schema, model } from "mongoose";

import { baseSchemaFields } from "./base-schema";

const brandingSchema = new Schema(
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

const companySchema = new Schema(
  {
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
    branding: {
      type: brandingSchema,
      default: {},
    },
    configuration: {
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

companySchema.index(
  { slug: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

export type Company = HydratedDocument<
  InferCompany & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

type InferCompany = {
  name: string;
  slug: string;
  primaryContactEmail: string;
  branding: {
    logoUrl: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
  };
  configuration: Map<string, unknown>;
  schemaVersion: number;
  metadata: Map<string, unknown>;
  deletedAt: Date | null;
};

export const CompanyModel = model("Company", companySchema);
