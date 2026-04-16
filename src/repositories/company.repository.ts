import { Types } from "mongoose";

import { CompanyModel } from "../models/company.model";

export const companyRepository = {
  create: (payload: Record<string, unknown>) => CompanyModel.create(payload),

  findAll: (limit = 50) =>
    CompanyModel.find({
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .limit(limit),

  findById: (companyId: string | Types.ObjectId) =>
    CompanyModel.findOne({
      _id: companyId,
      deletedAt: null,
    }),

  findBySlug: (slug: string) =>
    CompanyModel.findOne({
      slug,
      deletedAt: null,
    }),

  findByIds: (companyIds: Array<string | Types.ObjectId>) =>
    CompanyModel.find({
      _id: { $in: companyIds },
      deletedAt: null,
    }).sort({ createdAt: 1 }),

  countAll: () =>
    CompanyModel.countDocuments({
      deletedAt: null,
    }),

  updateById: (
    companyId: string | Types.ObjectId,
    payload: Record<string, unknown>,
  ) =>
    CompanyModel.findOneAndUpdate(
      {
        _id: companyId,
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
