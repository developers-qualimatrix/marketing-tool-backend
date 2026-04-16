import { Types } from "mongoose";

import { CampaignModel } from "../models/campaign.model";

export const campaignRepository = {
  create: (payload: Record<string, unknown>) => CampaignModel.create(payload),

  countAll: () =>
    CampaignModel.countDocuments({
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    campaignId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    CampaignModel.findOne({
      _id: campaignId,
      businessId,
      deletedAt: null,
    }),

  findByBusinessId: (
    businessId: string | Types.ObjectId,
    options: { status?: string; limit?: number } = {},
  ) =>
    CampaignModel.find({
      businessId,
      ...(options.status ? { status: options.status } : {}),
      deletedAt: null,
    })
      .sort({ startDate: -1 })
      .limit(options.limit ?? 0),

  countByBusinessIdAndStatus: (
    businessId: string | Types.ObjectId,
    status?: string,
  ) =>
    CampaignModel.countDocuments({
      businessId,
      ...(status ? { status } : {}),
      deletedAt: null,
    }),

  updateById: (
    campaignId: string | Types.ObjectId,
    payload: Record<string, unknown>,
  ) =>
    CampaignModel.findOneAndUpdate(
      {
        _id: campaignId,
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
