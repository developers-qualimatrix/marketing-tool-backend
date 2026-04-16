import { Queue } from "bullmq";

import { getSharedRedisConnection } from "../common/redis.util";
import type { SocialPublishingJobData } from "../types/social-post";

export const SOCIAL_PUBLISHING_QUEUE_NAME = "social-publishing-queue";

const socialPublishingQueue = new Queue<SocialPublishingJobData>(
  SOCIAL_PUBLISHING_QUEUE_NAME,
  {
    connection: getSharedRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2_000,
      },
      removeOnComplete: 1_000,
      removeOnFail: 5_000,
    },
  },
);

const getDocumentId = (document: {
  id?: string;
  _id?: { toString(): string } | string;
}) =>
  document.id ??
  (typeof document._id === "string" ? document._id : document._id?.toString() ?? "");

export const socialPublishingService = {
  enqueuePost: async (postId: string) => {
    const job = await socialPublishingQueue.add(
      "social.post.publish",
      { postId },
      {
        jobId: `social-post:${postId}`,
      },
    );

    return {
      queueName: SOCIAL_PUBLISHING_QUEUE_NAME,
      jobId: job.id ?? null,
      postId,
      acceptedAt: new Date().toISOString(),
    };
  },

  enqueuePosts: async (
    posts: Array<{ id?: string; _id?: { toString(): string } | string }>,
  ) => {
    if (!posts.length) {
      return {
        queueName: SOCIAL_PUBLISHING_QUEUE_NAME,
        enqueuedCount: 0,
      };
    }

    const jobs = await socialPublishingQueue.addBulk(
      posts.map((post) => {
        const postId = getDocumentId(post);

        return {
          name: "social.post.publish",
          data: {
            postId,
          },
          opts: {
            jobId: `social-post:${postId}`,
          },
        };
      }),
    );

    return {
      queueName: SOCIAL_PUBLISHING_QUEUE_NAME,
      enqueuedCount: jobs.length,
    };
  },

  getQueue: () => socialPublishingQueue,
};
