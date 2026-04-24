import { Types } from "mongoose";

import { SocialPostModel } from "../models/social-post.model";
import type { EngagementMetrics, SocialPostStatus } from "../types/social-post";

export const socialPostRepository = {
  create: (payload: Record<string, unknown>) => SocialPostModel.create(payload),

  findById: (postId: string | Types.ObjectId) =>
    SocialPostModel.findOne({
      _id: postId,
      deletedAt: null,
    }),

  findByIdAndBusinessId: (
    postId: string | Types.ObjectId,
    businessId: string | Types.ObjectId,
  ) =>
    SocialPostModel.findOne({
      _id: postId,
      businessId,
      deletedAt: null,
    }),

  findByBusinessId: (
    businessId: string | Types.ObjectId,
    options: { status?: string; limit?: number } = {},
  ) =>
    SocialPostModel.find({
      businessId,
      ...(options.status ? { status: options.status } : {}),
      deletedAt: null,
    })
      .sort({ scheduledAt: -1 })
      .limit(options.limit ?? 0),

  countByBusinessId: (businessId: string | Types.ObjectId, status?: string) =>
    SocialPostModel.countDocuments({
      businessId,
      ...(status ? { status } : {}),
      deletedAt: null,
    }),

  findDueScheduledPosts: (referenceTime: Date, limit = 100) =>
    SocialPostModel.find({
      scheduledAt: { $lte: referenceTime },
      status: "Scheduled",
      deletedAt: null,
    })
      .sort({ scheduledAt: 1 })
      .limit(limit),

  findPublishedPostsForSync: (limit = 50) =>
    SocialPostModel.find({
      status: "Published",
      providerPostId: { $ne: null },
      deletedAt: null,
    })
      .sort({ publishedAt: -1 })
      .limit(limit),

  updateById: (postId: string | Types.ObjectId, payload: Record<string, unknown>) =>
    SocialPostModel.findOneAndUpdate(
      {
        _id: postId,
        deletedAt: null,
      },
      {
        $set: payload,
      },
      {
        new: true,
      },
    ),

  updateStatusById: (
    postId: string | Types.ObjectId,
    status: SocialPostStatus,
  ) =>
    SocialPostModel.findOneAndUpdate(
      {
        _id: postId,
        deletedAt: null,
      },
      {
        $set: { status },
      },
      {
        new: true,
      },
    ),

  updateEngagementById: (
    postId: string | Types.ObjectId,
    engagement: EngagementMetrics,
  ) =>
    SocialPostModel.findOneAndUpdate(
      {
        _id: postId,
        deletedAt: null,
      },
      {
        $set: {
          "engagement.likes": engagement.likes,
          "engagement.shares": engagement.shares,
          "engagement.comments": engagement.comments,
          "engagement.impressions": engagement.impressions,
          "engagement.clicks": engagement.clicks,
        },
      },
      {
        new: true,
      },
    ),
};
