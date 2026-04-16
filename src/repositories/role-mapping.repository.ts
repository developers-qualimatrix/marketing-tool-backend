import { Types } from "mongoose";

import { RoleMappingModel } from "../models/role-mapping.model";

export const roleMappingRepository = {
  create: (payload: Record<string, unknown>) => RoleMappingModel.create(payload),

  findAll: (limit = 1_000) =>
    RoleMappingModel.find({
      deletedAt: null,
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(limit),

  countInvited: () =>
    RoleMappingModel.countDocuments({
      status: "invited",
      deletedAt: null,
    }),

  findById: (roleMappingId: string | Types.ObjectId) =>
    RoleMappingModel.findOne({
      _id: roleMappingId,
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    roleMappingId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    RoleMappingModel.findOne({
      _id: roleMappingId,
      businessId,
      deletedAt: null,
    }),

  findActiveByUserId: (userId: string | Types.ObjectId) =>
    RoleMappingModel.find({
      userId,
      status: "active",
      deletedAt: null,
    }),

  findByBusinessId: (businessId: string | Types.ObjectId) =>
    RoleMappingModel.find({
      businessId,
      deletedAt: null,
    }).sort({ createdAt: 1 }),

  findByCompanyId: (companyId: string | Types.ObjectId) =>
    RoleMappingModel.find({
      companyId,
      deletedAt: null,
    }).sort({ updatedAt: -1, createdAt: -1 }),

  findByBusinessIdAndEmail: (
    businessId: string | Types.ObjectId,
    invitedEmail: string,
  ) =>
    RoleMappingModel.findOne({
      businessId,
      invitedEmail,
      deletedAt: null,
    }),

  findActiveByUserIdAndBusinessId: (
    userId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    RoleMappingModel.findOne({
      userId,
      businessId,
      status: "active",
      deletedAt: null,
    }),

  findPendingInviteByTokenHash: (inviteTokenHash: string) =>
    RoleMappingModel.findOne({
      inviteTokenHash,
      status: "invited",
      deletedAt: null,
    }),

  findPendingInvitesByTokenHash: (inviteTokenHash: string) =>
    RoleMappingModel.find({
      inviteTokenHash,
      status: "invited",
      deletedAt: null,
    }).sort({ createdAt: 1 }),

  updateById: (
    roleMappingId: string | Types.ObjectId,
    payload: Record<string, unknown>,
  ) =>
    RoleMappingModel.findOneAndUpdate(
      {
        _id: roleMappingId,
        deletedAt: null,
      },
      {
        $set: payload,
      },
      {
        new: true,
      },
    ),

  countActiveBusinessOwners: (businessId: string | Types.ObjectId) =>
    RoleMappingModel.countDocuments({
      businessId,
      role: "business_owner",
      status: "active",
      deletedAt: null,
    }),
};
