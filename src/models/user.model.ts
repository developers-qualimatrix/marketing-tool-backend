import { HydratedDocument, Schema, model } from "mongoose";

import { PLATFORM_ROLES } from "../common/permissions";
import { baseSchemaFields } from "./base-schema";

const USER_STATUSES = ["active", "invited", "disabled"] as const;

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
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
    passwordHash: {
      type: String,
      required: true,
    },
    globalRoles: {
      type: [String],
      enum: PLATFORM_ROLES,
      default: [],
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "active",
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    ...baseSchemaFields,
  },
  {
    timestamps: true,
  },
);

userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null },
  },
);

type InferUser = {
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  globalRoles: (typeof PLATFORM_ROLES)[number][];
  status: (typeof USER_STATUSES)[number];
  lastLoginAt: Date | null;
  schemaVersion: number;
  metadata: Map<string, unknown>;
  deletedAt: Date | null;
};

export type User = HydratedDocument<
  InferUser & {
    createdAt: Date;
    updatedAt: Date;
  }
>;

export const UserModel = model("User", userSchema);
