import { connectToDatabase } from "../common/db";
import { socialPostRepository } from "../repositories/social-post.repository";
import { socialPublishingService } from "./social-publishing.service";
import { engagementSyncService } from "./engagement-sync.service";

const publishingIntervalMs = 60_000;
const engagementSyncIntervalMs = 5 * 60_000;

let publishingHandle: NodeJS.Timeout | null = null;
let engagementHandle: NodeJS.Timeout | null = null;

const enqueueDueSocialPosts = async () => {
  const duePosts = await socialPostRepository.findDueScheduledPosts(new Date());

  if (!duePosts.length) {
    return {
      enqueuedCount: 0,
    };
  }

  const result = await socialPublishingService.enqueuePosts(duePosts);

  console.log(`Queued ${result.enqueuedCount} scheduled social post(s)`);

  return result;
};

const enqueueEngagementSyncs = async () => {
  const publishedPosts = await socialPostRepository.findPublishedPostsForSync(50);

  if (!publishedPosts.length) {
    return {
      enqueuedCount: 0,
    };
  }

  const result = await engagementSyncService.enqueueBulkSync(publishedPosts);

  console.log(`Queued ${result.enqueuedCount} engagement sync(s)`);

  return result;
};

export const startSocialPublishingScheduler = () => {
  if (publishingHandle) {
    return publishingHandle;
  }

  void enqueueDueSocialPosts().catch((error: unknown) => {
    console.error("Failed to enqueue due social posts", error);
  });

  publishingHandle = setInterval(() => {
    void enqueueDueSocialPosts().catch((error: unknown) => {
      console.error("Failed to enqueue due social posts", error);
    });
  }, publishingIntervalMs);

  return publishingHandle;
};

export const startEngagementSyncScheduler = () => {
  if (engagementHandle) {
    return engagementHandle;
  }

  void enqueueEngagementSyncs().catch((error: unknown) => {
    console.error("Failed to enqueue engagement syncs", error);
  });

  engagementHandle = setInterval(() => {
    void enqueueEngagementSyncs().catch((error: unknown) => {
      console.error("Failed to enqueue engagement syncs", error);
    });
  }, engagementSyncIntervalMs);

  return engagementHandle;
};

if (require.main === module) {
  void (async () => {
    await connectToDatabase();
    startSocialPublishingScheduler();
    startEngagementSyncScheduler();
    console.log("Social publishing scheduler started");
    console.log("Engagement sync scheduler started (every 5 min)");
  })().catch((error: unknown) => {
    console.error("Failed to start social scheduler", error);
    process.exit(1);
  });
}
