import { AppError } from "../common/errors";
import { serializeSocialPost } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import { socialAccountRepository } from "../repositories/social-account.repository";
import { socialPostRepository } from "../repositories/social-post.repository";
import type { CreateSocialPostInput, SocialPostStatus } from "../types/social-post";
import { EMPTY_ENGAGEMENT } from "../types/social-post";
import { socialPublishingService } from "./social-publishing.service";
import { aiService } from "./ai.service";

const assertBusinessExists = async (businessId: string) => {
  const business = await businessRepository.findById(businessId);

  if (!business) {
    throw AppError.notFound("Business not found");
  }

  return business;
};

const assertAccountBelongsToBusiness = async (
  businessId: string,
  accountId: string,
) => {
  const account = await socialAccountRepository.findByIdAndBusinessId(
    accountId,
    businessId,
  );

  if (!account) {
    throw AppError.badRequest("Social account does not belong to this business");
  }

  return account;
};

const normalizeMediaUrls = (mediaUrls?: string[]) =>
  Array.from(new Set((mediaUrls ?? []).map((url) => url.trim()).filter(Boolean)));

const getDocumentId = (document: {
  id?: string;
  _id?: { toString(): string } | string;
}) =>
  document.id ??
  (typeof document._id === "string" ? document._id : document._id?.toString() ?? "");

const enqueueIfDue = async (post: {
  id?: string;
  _id?: { toString(): string } | string;
  scheduledAt: Date;
  status: SocialPostStatus;
}) => {
  if (post.status === "Scheduled" && post.scheduledAt <= new Date()) {
    await socialPublishingService.enqueuePost(getDocumentId(post));
  }
};

const buildSocialPostPayload = (
  businessId: string,
  input: Omit<CreateSocialPostInput, "businessId">,
) => ({
  businessId,
  accountId: input.accountId,
  content: input.content.trim(),
  mediaUrls: normalizeMediaUrls(input.mediaUrls),
  scheduledAt: input.scheduledAt,
  status: input.status,
  providerPostId: null,
  publishedAt: null,
  engagement: { ...EMPTY_ENGAGEMENT },
  schemaVersion: input.schemaVersion ?? 1,
  metadata: input.metadata ?? {},
  deletedAt: input.deletedAt ?? null,
});

export const socialPostService = {
  listPosts: async (
    businessId: string,
    filters: {
      status?: SocialPostStatus;
    },
  ) => {
    await assertBusinessExists(businessId);

    const posts = await socialPostRepository.findByBusinessId(businessId, filters);

    return {
      items: posts.map(serializeSocialPost),
      count: posts.length,
    };
  },

  getById: async (businessId: string, postId: string) => {
    const post = await socialPostRepository.findByIdAndBusinessId(postId, businessId);

    if (!post) {
      throw AppError.notFound("Social post not found");
    }

    return serializeSocialPost(post);
  },

  createPost: async (
    businessId: string,
    input: Omit<CreateSocialPostInput, "businessId" | "scheduledAt"> & {
      scheduledAt?: Date;
    },
  ) => {
    await assertBusinessExists(businessId);
    await assertAccountBelongsToBusiness(businessId, input.accountId.toString());

    const post = await socialPostRepository.create(
      buildSocialPostPayload(businessId, {
        ...input,
        scheduledAt: input.scheduledAt ?? new Date(),
      }),
    );

    await enqueueIfDue(post);

    return serializeSocialPost(post);
  },

  updatePost: async (
    businessId: string,
    postId: string,
    input: Partial<
      Omit<CreateSocialPostInput, "businessId" | "schemaVersion" | "deletedAt">
    >,
  ) => {
    const post = await socialPostRepository.findByIdAndBusinessId(postId, businessId);

    if (!post) {
      throw AppError.notFound("Social post not found");
    }

    if (post.status === "Published") {
      throw AppError.badRequest("Published posts cannot be edited");
    }

    if (input.accountId) {
      await assertAccountBelongsToBusiness(businessId, input.accountId.toString());
    }

    const updatedPost = await socialPostRepository.updateById(postId, {
      ...(input.accountId ? { accountId: input.accountId } : {}),
      ...(input.content ? { content: input.content.trim() } : {}),
      ...(input.mediaUrls ? { mediaUrls: normalizeMediaUrls(input.mediaUrls) } : {}),
      ...(input.scheduledAt ? { scheduledAt: input.scheduledAt } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedPost) {
      throw AppError.notFound("Social post not found");
    }

    await enqueueIfDue(updatedPost);

    return serializeSocialPost(updatedPost);
  },

  publishNow: async (businessId: string, postId: string) => {
    const post = await socialPostRepository.findByIdAndBusinessId(postId, businessId);

    if (!post) {
      throw AppError.notFound("Social post not found");
    }

    const updatedPost = await socialPostRepository.updateById(postId, {
      status: "Scheduled",
      scheduledAt: new Date(),
    });

    if (!updatedPost) {
      throw AppError.notFound("Social post not found");
    }

    await socialPublishingService.enqueuePost(updatedPost.id);

    return serializeSocialPost(updatedPost);
  },

  getEngagement: async (businessId: string, postId: string) => {
    const post = await socialPostRepository.findByIdAndBusinessId(postId, businessId);

    if (!post) {
      throw AppError.notFound("Social post not found");
    }

    const engagement = {
      likes: post.engagement?.likes ?? 0,
      shares: post.engagement?.shares ?? 0,
      comments: post.engagement?.comments ?? 0,
      impressions: post.engagement?.impressions ?? 0,
      clicks: post.engagement?.clicks ?? 0,
    };

    const analysis = await aiService.analyzeEngagement(engagement);

    return {
      postId: post.id,
      status: post.status,
      providerPostId: post.providerPostId ?? null,
      publishedAt: post.publishedAt ?? null,
      engagement,
      ai: analysis,
    };
  },
};
