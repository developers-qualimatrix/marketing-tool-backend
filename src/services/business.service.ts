import { AppError } from "../common/errors";
import { serializeBusiness } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";

interface UpdateBusinessInput {
  name?: string;
  primaryContactEmail?: string;
  status?: "active" | "inactive";
  branding?: Record<string, string | null | undefined>;
  configuration?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export const businessService = {
  getById: async (businessId: string) => {
    const business = await businessRepository.findById(businessId);

    if (!business) {
      throw AppError.notFound("Business not found");
    }

    return serializeBusiness(business);
  },

  updateProfile: async (businessId: string, input: UpdateBusinessInput) => {
    const updatedBusiness = await businessRepository.updateById(businessId, {
      ...(input.name ? { name: input.name } : {}),
      ...(input.primaryContactEmail
        ? { primaryContactEmail: input.primaryContactEmail }
        : {}),
      ...(input.status ? { status: input.status } : {}),
      ...(input.branding ? { branding: input.branding } : {}),
      ...(input.configuration ? { configuration: input.configuration } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedBusiness) {
      throw AppError.notFound("Business not found");
    }

    return serializeBusiness(updatedBusiness);
  },
};
