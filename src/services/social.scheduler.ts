import { connectToDatabase } from "../common/db";
import { socialPostRepository } from "../repositories/social-post.repository";
import { socialPublishingService } from "./social-publishing.service";

const schedulerIntervalMs = 60_000;
let schedulerHandle: NodeJS.Timeout | null = null;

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

export const startSocialPublishingScheduler = () => {
  if (schedulerHandle) {
    return schedulerHandle;
  }

  void enqueueDueSocialPosts().catch((error: unknown) => {
    console.error("Failed to enqueue due social posts", error);
  });

  schedulerHandle = setInterval(() => {
    void enqueueDueSocialPosts().catch((error: unknown) => {
      console.error("Failed to enqueue due social posts", error);
    });
  }, schedulerIntervalMs);

  return schedulerHandle;
};

if (require.main === module) {
  void (async () => {
    await connectToDatabase();
    startSocialPublishingScheduler();
    console.log("Social publishing scheduler started");
  })().catch((error: unknown) => {
    console.error("Failed to start social publishing scheduler", error);
    process.exit(1);
  });
}
