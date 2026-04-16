import { app } from "./app";
import { appConfig } from "./common/config";
import { connectToDatabase } from "./common/db";
import { startLeadIngestionWorker } from "./services/lead.worker";
import { startSocialPublishingScheduler } from "./services/social.scheduler";
import { startSocialPublishingWorker } from "./services/social.worker";

const startServer = async () => {
  await connectToDatabase();
  startLeadIngestionWorker();
  startSocialPublishingWorker();
  startSocialPublishingScheduler();

  app.listen(appConfig.port, () => {
    console.log(
      `LucidMarketer backend listening on port ${appConfig.port} in ${appConfig.nodeEnv} mode`,
    );
  });
};

startServer().catch((error: unknown) => {
  console.error("Failed to start LucidMarketer backend", error);
  process.exit(1);
});
