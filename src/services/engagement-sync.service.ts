import { Queue } from "bullmq";

import { getSharedRedisConnection } from "../common/redis.util";
import type { EngagementSyncJobData } from "../types/social-post";

export const ENGAGEMENT_SYNC_QUEUE_NAME = "engagement-sync-queue";

const engagementSyncQueue = new Queue<EngagementSyncJobData>(
  ENGAGEMENT_SYNC_QUEUE_NAME,
  {
    connection: getSharedRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 3_000,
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

export const engagementSyncService = {
  enqueueSync: async (postId: string) => {
    const job = await engagementSyncQueue.add(
      "engagement.sync",
      { postId },
      {
        jobId: `engagement-sync:${postId}`,
      },
    );

    return {
      queueName: ENGAGEMENT_SYNC_QUEUE_NAME,
      jobId: job.id ?? null,
      postId,
      acceptedAt: new Date().toISOString(),
    };
  },

  enqueueBulkSync: async (
    posts: Array<{ id?: string; _id?: { toString(): string } | string }>,
  ) => {
    if (!posts.length) {
      return {
        queueName: ENGAGEMENT_SYNC_QUEUE_NAME,
        enqueuedCount: 0,
      };
    }

    const jobs = await engagementSyncQueue.addBulk(
      posts.map((post) => {
        const postId = getDocumentId(post);

        return {
          name: "engagement.sync",
          data: { postId },
          opts: {
            jobId: `engagement-sync:${postId}`,
          },
        };
      }),
    );

    return {
      queueName: ENGAGEMENT_SYNC_QUEUE_NAME,
      enqueuedCount: jobs.length,
    };
  },

  getQueue: () => engagementSyncQueue,
};
