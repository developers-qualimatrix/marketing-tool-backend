import { Worker } from "bullmq";

import { createRedisConnection } from "../common/redis.util";
import { connectToDatabase } from "../common/db";
import type { LeadIngestionJobData } from "../types/lead";
import { leadService } from "./lead.service";
import { LEAD_INGESTION_QUEUE_NAME } from "./lead-ingestion.service";

let leadIngestionWorker: Worker<LeadIngestionJobData> | null = null;

export const startLeadIngestionWorker = () => {
  if (leadIngestionWorker) {
    return leadIngestionWorker;
  }

  leadIngestionWorker = new Worker<LeadIngestionJobData>(
    LEAD_INGESTION_QUEUE_NAME,
    async (job) => leadService.createFromIngestionJob(job.data),
    {
      connection: createRedisConnection(),
      concurrency: 10,
    },
  );

  leadIngestionWorker.on("completed", (job) => {
    console.log(`Lead ingestion job ${job.id} completed`);
  });

  leadIngestionWorker.on("failed", (job, error) => {
    console.error(`Lead ingestion job ${job?.id ?? "unknown"} failed`, error);
  });

  return leadIngestionWorker;
};

if (require.main === module) {
  void (async () => {
    await connectToDatabase();
    startLeadIngestionWorker();
    console.log("Lead ingestion worker started");
  })().catch((error: unknown) => {
    console.error("Failed to start lead ingestion worker", error);
    process.exit(1);
  });
}
