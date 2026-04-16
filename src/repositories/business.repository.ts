import { Types } from "mongoose";

import { BusinessModel } from "../models/business.model";

export const businessRepository = {
  create: (payload: Record<string, unknown>) => BusinessModel.create(payload),

  findAll: (limit = 200) =>
    BusinessModel.find({
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .limit(limit),

  countAll: () =>
    BusinessModel.countDocuments({
      deletedAt: null,
    }),

  findById: (businessId: string | Types.ObjectId) =>
    BusinessModel.findOne({
      _id: businessId,
      deletedAt: null,
    }),

  findBySlug: (companyId: string | Types.ObjectId, slug: string) =>
    BusinessModel.findOne({
      companyId,
      slug,
      deletedAt: null,
    }),

  findByCompanyId: (companyId: string | Types.ObjectId) =>
    BusinessModel.find({
      companyId,
      deletedAt: null,
    }).sort({ createdAt: 1 }),

  findByIds: (businessIds: Array<string | Types.ObjectId>) =>
    BusinessModel.find({
      _id: { $in: businessIds },
      deletedAt: null,
    }).sort({ createdAt: 1 }),

  updateById: (
    businessId: string | Types.ObjectId,
    payload: Record<string, unknown>,
  ) =>
    BusinessModel.findOneAndUpdate(
      {
        _id: businessId,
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
