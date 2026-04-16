import { AppError } from "../common/errors";
import { serializeBusiness, serializeCompany } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import { companyRepository } from "../repositories/company.repository";

interface UpdateCompanyInput {
  name?: string;
  primaryContactEmail?: string;
  branding?: Record<string, string | null | undefined>;
  configuration?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export const companyService = {
  getById: async (companyId: string) => {
    const company = await companyRepository.findById(companyId);

    if (!company) {
      throw AppError.notFound("Company not found");
    }

    return serializeCompany(company);
  },

  listBusinesses: async (companyId: string) => {
    const company = await companyRepository.findById(companyId);

    if (!company) {
      throw AppError.notFound("Company not found");
    }

    const businesses = await businessRepository.findByCompanyId(companyId);

    return {
      company: serializeCompany(company),
      items: businesses.map(serializeBusiness),
      count: businesses.length,
    };
  },

  updateProfile: async (companyId: string, input: UpdateCompanyInput) => {
    const updatedCompany = await companyRepository.updateById(companyId, {
      ...(input.name ? { name: input.name } : {}),
      ...(input.primaryContactEmail
        ? { primaryContactEmail: input.primaryContactEmail }
        : {}),
      ...(input.branding ? { branding: input.branding } : {}),
      ...(input.configuration ? { configuration: input.configuration } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedCompany) {
      throw AppError.notFound("Company not found");
    }

    return serializeCompany(updatedCompany);
  },
};
