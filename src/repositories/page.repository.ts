import { Types } from "mongoose";

import { PageModel } from "../models/page.model";

export const pageRepository = {
  create: (payload: Record<string, unknown>) => PageModel.create(payload),

  findById: (pageId: string | Types.ObjectId) =>
    PageModel.findOne({
      _id: pageId,
      deletedAt: null,
    }),

  findActiveById: (pageId: string | Types.ObjectId) =>
    PageModel.findOne({
      _id: pageId,
      isActive: true,
      deletedAt: null,
    }),

  findActiveByBusinessIdAndSlug: (
    businessId: string | Types.ObjectId,
    slug: string,
  ) =>
    PageModel.findOne({
      businessId,
      slug,
      isActive: true,
      deletedAt: null,
    }),

  findByBusinessIdAndSlug: (
    businessId: string | Types.ObjectId,
    slug: string,
  ) =>
    PageModel.findOne({
      businessId,
      slug,
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    pageId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    PageModel.findOne({
      _id: pageId,
      businessId,
      deletedAt: null,
    }),

  findByBusinessId: (
    businessId: string | Types.ObjectId,
    options: { isActive?: boolean; limit?: number } = {},
  ) =>
    PageModel.find({
      businessId,
      ...(typeof options.isActive === "boolean"
        ? { isActive: options.isActive }
        : {}),
      deletedAt: null,
    })
      .sort({ updatedAt: -1 })
      .limit(options.limit ?? 0),

  countByBusinessId: (
    businessId: string | Types.ObjectId,
    isActive?: boolean,
  ) =>
    PageModel.countDocuments({
      businessId,
      ...(typeof isActive === "boolean" ? { isActive } : {}),
      deletedAt: null,
    }),

  updateById: (pageId: string | Types.ObjectId, payload: Record<string, unknown>) =>
    PageModel.findOneAndUpdate(
      {
        _id: pageId,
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
