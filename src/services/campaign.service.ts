import { AppError } from "../common/errors";
import { serializeCampaign } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import { campaignRepository } from "../repositories/campaign.repository";
import type { CampaignStatus, CreateCampaignInput } from "../types/campaign";

const assertBusinessExists = async (businessId: string) => {
  const business = await businessRepository.findById(businessId);

  if (!business) {
    throw AppError.notFound("Business not found");
  }

  return business;
};

const assertCampaignDateRange = (startDate: Date, endDate?: Date | null) => {
  if (endDate && endDate < startDate) {
    throw AppError.badRequest("Campaign endDate must be after startDate");
  }
};

const buildCampaignPayload = (
  businessId: string,
  input: Omit<CreateCampaignInput, "businessId">,
) => {
  assertCampaignDateRange(input.startDate, input.endDate);

  return {
    businessId,
    name: input.name.trim(),
    goal: input.goal.trim(),
    budget: input.budget,
    spentAmount: input.spentAmount ?? 0,
    startDate: input.startDate,
    endDate: input.endDate ?? null,
    status: input.status,
    channels: Array.from(new Set(input.channels)),
    schemaVersion: input.schemaVersion ?? 1,
    metadata: input.metadata ?? {},
    deletedAt: input.deletedAt ?? null,
  };
};

export const campaignService = {
  listCampaigns: async (
    businessId: string,
    filters: {
      status?: CampaignStatus;
    },
  ) => {
    await assertBusinessExists(businessId);

    const campaigns = await campaignRepository.findByBusinessId(businessId, filters);

    return {
      items: campaigns.map(serializeCampaign),
      count: campaigns.length,
    };
  },

  getById: async (businessId: string, campaignId: string) => {
    const campaign = await campaignRepository.findByIdAndBusinessId(
      campaignId,
      businessId,
    );

    if (!campaign) {
      throw AppError.notFound("Campaign not found");
    }

    return serializeCampaign(campaign);
  },

  createCampaign: async (
    businessId: string,
    input: Omit<CreateCampaignInput, "businessId">,
  ) => {
    await assertBusinessExists(businessId);

    const campaign = await campaignRepository.create(
      buildCampaignPayload(businessId, input),
    );

    return serializeCampaign(campaign);
  },

  updateCampaign: async (
    businessId: string,
    campaignId: string,
    input: Partial<Omit<CreateCampaignInput, "businessId" | "schemaVersion" | "deletedAt">>,
  ) => {
    const campaign = await campaignRepository.findByIdAndBusinessId(
      campaignId,
      businessId,
    );

    if (!campaign) {
      throw AppError.notFound("Campaign not found");
    }

    const nextStartDate = input.startDate ?? campaign.startDate;
    const nextEndDate =
      input.endDate === undefined ? campaign.endDate : input.endDate;

    assertCampaignDateRange(nextStartDate, nextEndDate);

    const updatedCampaign = await campaignRepository.updateById(campaignId, {
      ...(input.name ? { name: input.name.trim() } : {}),
      ...(input.goal ? { goal: input.goal.trim() } : {}),
      ...(typeof input.budget === "number" ? { budget: input.budget } : {}),
      ...(typeof input.spentAmount === "number"
        ? { spentAmount: input.spentAmount }
        : {}),
      ...(input.startDate ? { startDate: input.startDate } : {}),
      ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.channels ? { channels: Array.from(new Set(input.channels)) } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedCampaign) {
      throw AppError.notFound("Campaign not found");
    }

    return serializeCampaign(updatedCampaign);
  },
};
