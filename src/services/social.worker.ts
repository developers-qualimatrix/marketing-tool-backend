import { Worker } from "bullmq";

import { createRedisConnection } from "../common/redis.util";
import { connectToDatabase } from "../common/db";
import { socialPostRepository } from "../repositories/social-post.repository";
import type { SocialPublishingJobData } from "../types/social-post";
import { socialAccountService } from "./social-account.service";
import { SOCIAL_PUBLISHING_QUEUE_NAME } from "./social-publishing.service";

let socialPublishingWorker: Worker<SocialPublishingJobData> | null = null;

const maskToken = (token: string) =>
  token.length <= 8 ? "********" : `${token.slice(0, 4)}...${token.slice(-4)}`;

const generateProviderPostId = (provider: string) =>
  `${provider}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const publishToProvider = async ({
  provider,
  providerAccountId,
  content,
  mediaUrls,
  accessToken,
}: {
  provider: "facebook" | "linkedin" | "instagram" | "twitter";
  providerAccountId: string;
  content: string;
  mediaUrls: string[];
  accessToken: string;
}): Promise<string> => {
  console.log("Stub social publish", {
    provider,
    providerAccountId,
    contentLength: content.length,
    mediaCount: mediaUrls.length,
    maskedAccessToken: maskToken(accessToken),
  });

  // Return a simulated provider post ID
  return generateProviderPostId(provider);
};

const processSocialPublishingJob = async ({ postId }: SocialPublishingJobData) => {
  const post = await socialPostRepository.findById(postId);

  if (!post) {
    throw new Error(`Social post ${postId} not found`);
  }

  if (post.status !== "Scheduled") {
    return {
      postId: post.id,
      skipped: true,
      status: post.status,
    };
  }

  const account = await socialAccountService.getDecryptedById(post.accountId.toString());

  const providerPostId = await publishToProvider({
    provider: account.provider,
    providerAccountId: account.providerAccountId,
    content: post.content,
    mediaUrls: post.mediaUrls,
    accessToken: account.accessToken,
  });

  await socialPostRepository.updateById(post.id, {
    status: "Published",
    providerPostId,
    publishedAt: new Date(),
  });

  return {
    postId: post.id,
    status: "Published",
    providerPostId,
  };
};

export const startSocialPublishingWorker = () => {
  if (socialPublishingWorker) {
    return socialPublishingWorker;
  }

  socialPublishingWorker = new Worker<SocialPublishingJobData>(
    SOCIAL_PUBLISHING_QUEUE_NAME,
    async (job) => {
      try {
        return await processSocialPublishingJob(job.data);
      } catch (error) {
        await socialPostRepository.updateStatusById(job.data.postId, "Failed");
        throw error;
      }
    },
    {
      connection: createRedisConnection(),
      concurrency: 5,
    },
  );

  socialPublishingWorker.on("completed", (job) => {
    console.log(`Social publishing job ${job.id} completed`);
  });

  socialPublishingWorker.on("failed", (job, error) => {
    console.error(`Social publishing job ${job?.id ?? "unknown"} failed`, error);
  });

  return socialPublishingWorker;
};

if (require.main === module) {
  void (async () => {
    await connectToDatabase();
    startSocialPublishingWorker();
    console.log("Social publishing worker started");
  })().catch((error: unknown) => {
    console.error("Failed to start social publishing worker", error);
    process.exit(1);
  });
}
