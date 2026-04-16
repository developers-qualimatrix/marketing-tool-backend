import { AppError } from "../common/errors";
import { buildUniqueSlug, slugify } from "../common/slug";
import { serializePage } from "../common/serializers";
import { businessRepository } from "../repositories/business.repository";
import type { LeadCapturePayload } from "../types/lead";
import type { CreatePageInput } from "../types/page";
import { pageRepository } from "../repositories/page.repository";
import { leadIngestionService } from "./lead-ingestion.service";

const assertBusinessExists = async (businessId: string) => {
  const business = await businessRepository.findById(businessId);

  if (!business) {
    throw AppError.notFound("Business not found");
  }

  return business;
};

const resolvePageSlug = async (
  businessId: string,
  name: string,
  slug?: string,
  pageIdToExclude?: string,
) => {
  if (!slug) {
    return buildUniqueSlug(name, async (candidate) => {
      const existingPage = await pageRepository.findByBusinessIdAndSlug(
        businessId,
        candidate,
      );

      return Boolean(existingPage && existingPage.id !== pageIdToExclude);
    });
  }

  const normalizedSlug = slugify(slug);

  const existingPage = await pageRepository.findByBusinessIdAndSlug(
    businessId,
    normalizedSlug,
  );

  if (existingPage && existingPage.id !== pageIdToExclude) {
    throw AppError.conflict("A page with this slug already exists in the business");
  }

  return normalizedSlug;
};

const buildPagePayload = (input: CreatePageInput) => ({
  businessId: input.businessId,
  name: input.name.trim(),
  slug: input.slug,
  htmlContent: input.htmlContent.trim(),
  isActive: input.isActive ?? true,
  schemaVersion: input.schemaVersion ?? 1,
  metadata: input.metadata ?? {},
  deletedAt: input.deletedAt ?? null,
});

export const pageService = {
  listPages: async (businessId: string) => {
    await assertBusinessExists(businessId);
    const pages = await pageRepository.findByBusinessId(businessId);

    return {
      items: pages.map(serializePage),
      count: pages.length,
    };
  },

  getById: async (businessId: string, pageId: string) => {
    const page = await pageRepository.findByIdAndBusinessId(pageId, businessId);

    if (!page) {
      throw AppError.notFound("Page not found");
    }

    return serializePage(page);
  },

  getActivePublicPage: async (businessId: string, slug: string) => {
    const page = await pageRepository.findActiveByBusinessIdAndSlug(
      businessId,
      slugify(slug),
    );

    if (!page) {
      throw AppError.notFound("Active page not found");
    }

    return serializePage(page);
  },

  createPage: async (
    businessId: string,
    input: Omit<CreatePageInput, "businessId" | "slug"> & { slug?: string },
  ) => {
    await assertBusinessExists(businessId);

    const slug = await resolvePageSlug(businessId, input.name, input.slug);
    const page = await pageRepository.create(
      buildPagePayload({
        businessId,
        name: input.name,
        slug,
        htmlContent: input.htmlContent,
        isActive: input.isActive,
        metadata: input.metadata,
      }),
    );

    return serializePage(page);
  },

  updatePage: async (
    businessId: string,
    pageId: string,
    input: Partial<
      Omit<CreatePageInput, "businessId" | "schemaVersion" | "deletedAt">
    >,
  ) => {
    const page = await pageRepository.findByIdAndBusinessId(pageId, businessId);

    if (!page) {
      throw AppError.notFound("Page not found");
    }

    const nextSlug =
      input.slug == null
        ? undefined
        : await resolvePageSlug(
            businessId,
            input.name ?? page.name,
            input.slug,
            page.id,
          );

    const updatedPage = await pageRepository.updateById(pageId, {
      ...(input.name ? { name: input.name.trim() } : {}),
      ...(nextSlug ? { slug: nextSlug } : {}),
      ...(input.htmlContent ? { htmlContent: input.htmlContent.trim() } : {}),
      ...(typeof input.isActive === "boolean" ? { isActive: input.isActive } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    });

    if (!updatedPage) {
      throw AppError.notFound("Page not found");
    }

    return serializePage(updatedPage);
  },

  submitLeadForm: async (pageId: string, payload: LeadCapturePayload) => {
    const page = await pageRepository.findActiveById(pageId);

    if (!page) {
      throw AppError.notFound("Active page not found");
    }

    return leadIngestionService.enqueuePageLead(
      page.businessId.toString(),
      page.id,
      payload,
    );
  },
};
