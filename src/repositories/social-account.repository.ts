import { Types } from "mongoose";

import { SocialAccountModel } from "../models/social-account.model";
import type { SocialProvider } from "../types/social-account";

export const socialAccountRepository = {
  create: (payload: Record<string, unknown>) => SocialAccountModel.create(payload),

  findById: (accountId: string | Types.ObjectId) =>
    SocialAccountModel.findOne({
      _id: accountId,
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    accountId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    SocialAccountModel.findOne({
      _id: accountId,
      businessId,
      deletedAt: null,
    }),

  findByBusinessId: (businessId: string | Types.ObjectId) =>
    SocialAccountModel.find({
      businessId,
      deletedAt: null,
    }).sort({ createdAt: -1 }),

  countByBusinessId: (businessId: string | Types.ObjectId) =>
    SocialAccountModel.countDocuments({
      businessId,
      deletedAt: null,
    }),

  findByBusinessIdAndProviderAccountId: (
    businessId: string | Types.ObjectId,
    provider: SocialProvider,
    providerAccountId: string,
  ) =>
    SocialAccountModel.findOne({
      businessId,
      provider,
      providerAccountId,
      deletedAt: null,
    }),

  updateById: (
    accountId: string | Types.ObjectId,
    payload: Record<string, unknown>,
  ) =>
    SocialAccountModel.findOneAndUpdate(
      {
        _id: accountId,
        deletedAt: null,
      },
      {
        $set: payload,
      },
      {
        new: true,
      },
    ),
};
