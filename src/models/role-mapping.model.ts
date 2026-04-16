import { HydratedDocument, Schema, Types, model } from "mongoose";

import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS,
  ROLE_MAPPING_STATUSES,
  SCOPED_ROLES,
} from "../common/permissions";
import { baseSchemaFields } from "./base-schema";

const roleMappingSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    invitedEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      enum: SCOPED_ROLES,
      required: true,
    },
    permissions: {
      type: [String],
      enum: PERMISSIONS,
      default: DEFAULT_ROLE_PERMISSIONS.team_member,
    },
    status: {
      type: String,
      enum: ROLE_MAPPING_STATUSES,
      default: "invited",
    },
    invitedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    inviteTokenHash: {
      type: String,
      default: null,
    },
    inviteExpiresAt: {
      type: Date,
      default: null,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

roleMappingSchema.index(
  { businessId: 1, invitedEmail: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

type InferRoleMapping = {
  userId: Types.ObjectId | null;
  companyId: Types.ObjectId;
  businessId: Types.ObjectId;
  invitedEmail: string;
  role: (typeof SCOPED_ROLES)[number];
  permissions: (typeof PERMISSIONS)[number][];
  status: (typeof ROLE_MAPPING_STATUSES)[number];
  invitedByUserId: Types.ObjectId | null;
  inviteTokenHash: string | null;
  inviteExpiresAt: Date | null;
  acceptedAt: Date | null;
  schemaVersion: number;
  metadata: Map<string, unknown>;
  deletedAt: Date | null;
};

export type RoleMapping = HydratedDocument<
  InferRoleMapping & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const RoleMappingModel = model("RoleMapping", roleMappingSchema);
