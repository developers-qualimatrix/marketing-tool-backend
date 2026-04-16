import { AppError } from "../common/errors";
import {
  mapToObject,
  serializeBusiness,
  serializeCampaign,
  serializeCompany,
  serializeLead,
  serializeSocialPost,
} from "../common/serializers";
import { analyticsDataRepository } from "../repositories/analytics-data.repository";
import { businessRepository } from "../repositories/business.repository";
import { campaignRepository } from "../repositories/campaign.repository";
import { leadRepository } from "../repositories/lead.repository";
import { pageRepository } from "../repositories/page.repository";
import { socialAccountRepository } from "../repositories/social-account.repository";
import { socialPostRepository } from "../repositories/social-post.repository";
import { companyRepository } from "../repositories/company.repository";
import { roleMappingRepository } from "../repositories/role-mapping.repository";
import { userRepository } from "../repositories/user.repository";

const startOfDay = (value: Date) =>
  new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));

const getMetricValue = (value: unknown, path: string[]) =>
  path.reduce<unknown>(
    (current, segment) =>
      current && typeof current === "object" && segment in current
        ? (current as Record<string, unknown>)[segment]
        : undefined,
    value,
  );

const buildKpi = (value: number, previousValue = 0) => ({
  value,
  delta: value - previousValue,
  trend: [previousValue, value],
});

export const analyticsService = {
  getCompanyOverview: async (companyId: string) => {
    const businesses = await businessRepository.findByCompanyId(companyId);

    if (!businesses.length) {
      throw AppError.notFound("No businesses found for this company");
    }

    const businessSummaries = await Promise.all(
      businesses.map(async (business) => {
        const [
          leads,
          activeCampaigns,
          scheduledPosts,
          activePages,
          connectedAccounts,
        ] = await Promise.all([
          leadRepository.countByBusinessId(business.id),
          campaignRepository.countByBusinessIdAndStatus(business.id, "Active"),
          socialPostRepository.countByBusinessId(business.id, "Scheduled"),
          pageRepository.countByBusinessId(business.id, true),
          socialAccountRepository.countByBusinessId(business.id),
        ]);

        return {
          business: serializeBusiness(business),
          metrics: {
            leads,
            activeCampaigns,
            scheduledPosts,
            activePages,
            connectedAccounts,
          },
        };
      }),
    );

    const totals = businessSummaries.reduce(
      (summary, item) => ({
        leads: summary.leads + item.metrics.leads,
        activeCampaigns: summary.activeCampaigns + item.metrics.activeCampaigns,
        scheduledPosts: summary.scheduledPosts + item.metrics.scheduledPosts,
        activePages: summary.activePages + item.metrics.activePages,
        connectedAccounts:
          summary.connectedAccounts + item.metrics.connectedAccounts,
      }),
      {
        leads: 0,
        activeCampaigns: 0,
        scheduledPosts: 0,
        activePages: 0,
        connectedAccounts: 0,
      },
    );

    return {
      companyId,
      totals: {
        businesses: businessSummaries.length,
        ...totals,
      },
      businesses: businessSummaries,
    };
  },

  getPlatformOverview: async () => {
    const [
      companyCount,
      businessCount,
      userCount,
      pendingInvites,
      leadCount,
      campaignCount,
      recentCompanies,
    ] = await Promise.all([
      companyRepository.countAll(),
      businessRepository.countAll(),
      userRepository.countAll(),
      roleMappingRepository.countInvited(),
      leadRepository.countAll(),
      campaignRepository.countAll(),
      companyRepository.findAll(8),
    ]);

    const recentCompaniesWithBusinessCounts = await Promise.all(
      recentCompanies.map(async (company) => {
        const businesses = await businessRepository.findByCompanyId(company.id);

        return {
          ...serializeCompany(company),
          businessCount: businesses.length,
        };
      }),
    );

    return {
      kpis: {
        companies: companyCount,
        businesses: businessCount,
        users: userCount,
        pendingInvites,
        leads: leadCount,
        campaigns: campaignCount,
      },
      recentCompanies: recentCompaniesWithBusinessCounts,
    };
  },

  getBusinessDashboard: async (businessId: string) => {
    const business = await businessRepository.findById(businessId);

    if (!business) {
      throw AppError.notFound("Business not found");
    }

    const latestSnapshot =
      await analyticsDataRepository.findLatestDashboardSnapshot(businessId);
    const today = startOfDay(new Date());

    const [
      totalLeads,
      newLeads,
      contactedLeads,
      qualifiedLeads,
      lostLeads,
      webhookLeads,
      csvLeads,
      pageLeads,
      totalCampaigns,
      draftCampaigns,
      activeCampaigns,
      completedCampaigns,
      totalPages,
      activePages,
      socialAccounts,
      draftPosts,
      scheduledPosts,
      publishedPosts,
      failedPosts,
      recentLeads,
      recentCampaigns,
      recentSocialPosts,
    ] = await Promise.all([
      leadRepository.countByBusinessId(businessId),
      leadRepository.countByBusinessId(businessId, "New"),
      leadRepository.countByBusinessId(businessId, "Contacted"),
      leadRepository.countByBusinessId(businessId, "Qualified"),
      leadRepository.countByBusinessId(businessId, "Lost"),
      leadRepository.countByBusinessIdAndSource(businessId, "Webhook"),
      leadRepository.countByBusinessIdAndSource(businessId, "CSV"),
      leadRepository.countByBusinessIdAndSource(businessId, "Page"),
      campaignRepository.countByBusinessIdAndStatus(businessId),
      campaignRepository.countByBusinessIdAndStatus(businessId, "Draft"),
      campaignRepository.countByBusinessIdAndStatus(businessId, "Active"),
      campaignRepository.countByBusinessIdAndStatus(businessId, "Completed"),
      pageRepository.countByBusinessId(businessId),
      pageRepository.countByBusinessId(businessId, true),
      socialAccountRepository.countByBusinessId(businessId),
      socialPostRepository.countByBusinessId(businessId, "Draft"),
      socialPostRepository.countByBusinessId(businessId, "Scheduled"),
      socialPostRepository.countByBusinessId(businessId, "Published"),
      socialPostRepository.countByBusinessId(businessId, "Failed"),
      leadRepository.findByBusinessId(businessId, { limit: 5 }),
      campaignRepository.findByBusinessId(businessId, { limit: 5 }),
      socialPostRepository.findByBusinessId(businessId, { limit: 5 }),
    ]);

    const metrics = {
      leads: {
        total: totalLeads,
        byStatus: {
          New: newLeads,
          Contacted: contactedLeads,
          Qualified: qualifiedLeads,
          Lost: lostLeads,
        },
        bySource: {
          Webhook: webhookLeads,
          CSV: csvLeads,
          Page: pageLeads,
        },
      },
      campaigns: {
        total: totalCampaigns,
        byStatus: {
          Draft: draftCampaigns,
          Active: activeCampaigns,
          Completed: completedCampaigns,
        },
      },
      pages: {
        total: totalPages,
        active: activePages,
      },
      social: {
        connectedAccounts: socialAccounts,
        byStatus: {
          Draft: draftPosts,
          Scheduled: scheduledPosts,
          Published: publishedPosts,
          Failed: failedPosts,
        },
      },
    };

    const snapshot = await analyticsDataRepository.upsertDashboardSnapshot({
      businessId,
      snapshotDate: today,
      scope: "dashboard",
      metrics,
    });

    const previousMetrics =
      latestSnapshot && latestSnapshot.snapshotDate.getTime() < today.getTime()
        ? mapToObject(latestSnapshot.metrics)
        : null;

    return {
      business: serializeBusiness(business),
      snapshotDate: snapshot.snapshotDate,
      kpis: {
        totalLeads: buildKpi(
          totalLeads,
          Number(getMetricValue(previousMetrics, ["leads", "total"]) ?? 0),
        ),
        activeCampaigns: buildKpi(
          activeCampaigns,
          Number(
            getMetricValue(previousMetrics, ["campaigns", "byStatus", "Active"]) ??
              0,
          ),
        ),
        scheduledPosts: buildKpi(
          scheduledPosts,
          Number(
            getMetricValue(previousMetrics, ["social", "byStatus", "Scheduled"]) ??
              0,
          ),
        ),
        activePages: buildKpi(
          activePages,
          Number(getMetricValue(previousMetrics, ["pages", "active"]) ?? 0),
        ),
      },
      metrics,
      recent: {
        leads: recentLeads.map(serializeLead),
        campaigns: recentCampaigns.map(serializeCampaign),
        socialPosts: recentSocialPosts.map(serializeSocialPost),
      },
    };
  },
};
