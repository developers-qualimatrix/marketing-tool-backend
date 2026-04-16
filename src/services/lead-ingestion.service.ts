import { Queue } from "bullmq";

import { getSharedRedisConnection } from "../common/redis.util";
import type {
  LeadCapturePayload,
  LeadIngestionJobData,
  LeadSource,
} from "../types/lead";

export const LEAD_INGESTION_QUEUE_NAME = "lead-ingestion-queue";

const leadPayloadKeys = new Set([
  "firstName",
  "lastName",
  "email",
  "phone",
  "status",
  "tags",
  "assignedToUserId",
  "metadata",
]);

const normalizeTags = (tags?: string[]) =>
  Array.from(
    new Set(
      (tags ?? [])
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  );

const leadIngestionQueue = new Queue<LeadIngestionJobData>(
  LEAD_INGESTION_QUEUE_NAME,
  {
    connection: getSharedRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1_000,
      },
      removeOnComplete: 1_000,
      removeOnFail: 5_000,
    },
  },
);

const buildLeadMetadata = (
  payload: LeadCapturePayload,
  additionalMetadata?: Record<string, unknown>,
) => {
  const rawPayloadEntries = Object.entries(payload).filter(
    ([key]) => !leadPayloadKeys.has(key),
  );

  return {
    ...(payload.metadata ?? {}),
    ...Object.fromEntries(rawPayloadEntries),
    ...(additionalMetadata ?? {}),
  };
};

const buildLeadIngestionJobData = ({
  businessId,
  payload,
  source,
  additionalMetadata,
}: {
  businessId: string;
  payload: LeadCapturePayload;
  source: LeadSource;
  additionalMetadata?: Record<string, unknown>;
}): LeadIngestionJobData => ({
  businessId,
  firstName: payload.firstName.trim(),
  lastName: payload.lastName.trim(),
  email: payload.email.trim().toLowerCase(),
  phone: payload.phone?.trim() ?? "",
  status: payload.status ?? "New",
  source,
  tags: normalizeTags(payload.tags),
  assignedToUserId: payload.assignedToUserId ?? null,
  metadata: buildLeadMetadata(payload, additionalMetadata),
});

const enqueueLead = async (jobData: LeadIngestionJobData) => {
  const job = await leadIngestionQueue.add("lead.ingestion", jobData);

  return {
    queueName: LEAD_INGESTION_QUEUE_NAME,
    jobId: job.id ?? null,
    businessId: jobData.businessId,
    acceptedAt: new Date().toISOString(),
  };
};

export const leadIngestionService = {
  enqueueWebhookLead: async (businessId: string, payload: LeadCapturePayload) =>
    enqueueLead(
      buildLeadIngestionJobData({
        businessId,
        payload,
        source: "Webhook",
      }),
    ),

  enqueuePageLead: async (
    businessId: string,
    pageId: string,
    payload: LeadCapturePayload,
  ) =>
    enqueueLead(
      buildLeadIngestionJobData({
        businessId,
        payload,
        source: "Page",
        additionalMetadata: {
          pageId,
        },
      }),
    ),

  getQueue: () => leadIngestionQueue,
};
