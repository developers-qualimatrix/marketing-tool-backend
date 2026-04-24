import { Worker } from "bullmq";

import { createRedisConnection } from "../common/redis.util";
import { connectToDatabase } from "../common/db";
import { socialPostRepository } from "../repositories/social-post.repository";
import type { EngagementMetrics, EngagementSyncJobData } from "../types/social-post";
import { ENGAGEMENT_SYNC_QUEUE_NAME } from "./engagement-sync.service";

let engagementSyncWorker: Worker<EngagementSyncJobData> | null = null;

/**
 * Stub provider engagement fetcher.
 *
 * Replace this with real API calls to Facebook Graph API,
 * LinkedIn Marketing API, Instagram Graph API, etc.
 */
const fetchEngagementFromProvider = async (_postId: string): Promise<EngagementMetrics> => {
  const rand = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  return {
    likes: rand(5, 500),
    shares: rand(0, 80),
    comments: rand(0, 120),
    impressions: rand(200, 15_000),
    clicks: rand(10, 1_200),
  };
};

const processEngagementSyncJob = async ({ postId }: EngagementSyncJobData) => {
  const post = await socialPostRepository.findById(postId);

  if (!post) {
    throw new Error(`Social post ${postId} not found`);
  }

  if (post.status !== "Published") {
    return {
      postId: post.id,
      skipped: true,
      reason: `Post status is ${post.status}, not Published`,
    };
  }

  const engagement = await fetchEngagementFromProvider(
    post.providerPostId ?? post.id,
  );

  await socialPostRepository.updateEngagementById(post.id, engagement);

  return {
    postId: post.id,
    engagement,
  };
};

export const startEngagementSyncWorker = () => {
  if (engagementSyncWorker) {
    return engagementSyncWorker;
  }

  engagementSyncWorker = new Worker<EngagementSyncJobData>(
    ENGAGEMENT_SYNC_QUEUE_NAME,
    async (job) => {
      try {
        return await processEngagementSyncJob(job.data);
      } catch (error) {
        console.error(`Engagement sync failed for post ${job.data.postId}`, error);
        throw error;
      }
    },
    {
      connection: createRedisConnection(),
      concurrency: 3,
    },
  );

  engagementSyncWorker.on("completed", (job) => {
    console.log(`Engagement sync job ${job.id} completed`);
  });

  engagementSyncWorker.on("failed", (job, error) => {
    console.error(`Engagement sync job ${job?.id ?? "unknown"} failed`, error);
  });

  return engagementSyncWorker;
};

if (require.main === module) {
  void (async () => {
    await connectToDatabase();
    startEngagementSyncWorker();
    console.log("Engagement sync worker started");
  })().catch((error: unknown) => {
    console.error("Failed to start engagement sync worker", error);
    process.exit(1);
  });
}
