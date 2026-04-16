import mongoose from "mongoose";

import { connectToDatabase } from "../common/db";
import { resolveRolePermissions, type Permission } from "../common/permissions";
import { hashPassword } from "../common/password";
import { encrypt } from "../common/crypto.util";
import { AnalyticsDataModel } from "../models/analytics-data.model";
import { BusinessModel } from "../models/business.model";
import { CampaignModel } from "../models/campaign.model";
import { CompanyModel } from "../models/company.model";
import { LeadModel } from "../models/lead.model";
import { PageModel } from "../models/page.model";
import { RoleMappingModel } from "../models/role-mapping.model";
import { SocialAccountModel } from "../models/social-account.model";
import { SocialPostModel } from "../models/social-post.model";
import { UserModel } from "../models/user.model";

const seedLabel = "lucidmarketer-demo-v1";
const demoPassword = "Password123!";

const seededMetadata = (
  seedKey: string,
  extra: Record<string, unknown> = {},
) => ({
  seedLabel,
  seedKey,
  ...extra,
});

const startOfUtcDay = (date: Date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const buildLeadMetrics = (
  leads: Array<{
    status: "New" | "Contacted" | "Qualified" | "Lost";
    source: "Webhook" | "CSV" | "Page";
  }>,
) => ({
  total: leads.length,
  byStatus: {
    New: leads.filter((lead) => lead.status === "New").length,
    Contacted: leads.filter((lead) => lead.status === "Contacted").length,
    Qualified: leads.filter((lead) => lead.status === "Qualified").length,
    Lost: leads.filter((lead) => lead.status === "Lost").length,
  },
  bySource: {
    Webhook: leads.filter((lead) => lead.source === "Webhook").length,
    CSV: leads.filter((lead) => lead.source === "CSV").length,
    Page: leads.filter((lead) => lead.source === "Page").length,
  },
});

const adjustCount = (value: number, change = 1) => Math.max(0, value - change);

const teamManagerPermissions: Permission[] = [
  "business:read",
  "team:view",
  "lead:view",
  "lead:update",
  "lead:import",
  "page:view",
  "page:manage",
  "campaign:view",
  "campaign:manage",
  "social:view",
  "social:manage",
  "analytics:view",
];

const tenants = [
  {
    key: "northstar",
    name: "Northstar Group",
    slug: "northstar-group",
    primaryContactEmail: "owner@northstar.demo",
    branding: {
      logoUrl: null,
      primaryColor: "213 89% 52%",
      secondaryColor: "188 71% 41%",
    },
    configuration: {
      plan: "enterprise",
      industry: "Professional Services",
      seats: 48,
    },
    businesses: [
      {
        key: "nyc",
        name: "New York Flagship",
        slug: "new-york-flagship",
        primaryContactEmail: "owner@northstar.demo",
        branding: {
          logoUrl: null,
          primaryColor: "213 89% 52%",
          secondaryColor: "188 71% 41%",
        },
        configuration: {
          timezone: "America/New_York",
          locale: "en-US",
          vertical: "Enterprise Demand Gen",
        },
      },
      {
        key: "london",
        name: "London Growth Lab",
        slug: "london-growth-lab",
        primaryContactEmail: "owner@northstar.demo",
        branding: {
          logoUrl: null,
          primaryColor: "210 90% 48%",
          secondaryColor: "183 68% 38%",
        },
        configuration: {
          timezone: "Europe/London",
          locale: "en-GB",
          vertical: "Paid Media Expansion",
        },
      },
      {
        key: "sydney",
        name: "Sydney Performance Hub",
        slug: "sydney-performance-hub",
        primaryContactEmail: "owner@northstar.demo",
        branding: {
          logoUrl: null,
          primaryColor: "204 92% 44%",
          secondaryColor: "175 72% 35%",
        },
        configuration: {
          timezone: "Australia/Sydney",
          locale: "en-AU",
          vertical: "Lifecycle Retention",
        },
      },
    ],
  },
  {
    key: "bluepeak",
    name: "BluePeak Retail",
    slug: "bluepeak-retail",
    primaryContactEmail: "owner@bluepeak.demo",
    branding: {
      logoUrl: null,
      primaryColor: "22 88% 56%",
      secondaryColor: "198 73% 39%",
    },
    configuration: {
      plan: "growth",
      industry: "Retail",
      seats: 24,
    },
    businesses: [
      {
        key: "austin",
        name: "Austin Demand Studio",
        slug: "austin-demand-studio",
        primaryContactEmail: "owner@bluepeak.demo",
        branding: {
          logoUrl: null,
          primaryColor: "22 88% 56%",
          secondaryColor: "198 73% 39%",
        },
        configuration: {
          timezone: "America/Chicago",
          locale: "en-US",
          vertical: "Store Launch Campaigns",
        },
      },
      {
        key: "toronto",
        name: "Toronto Conversion Desk",
        slug: "toronto-conversion-desk",
        primaryContactEmail: "owner@bluepeak.demo",
        branding: {
          logoUrl: null,
          primaryColor: "15 84% 58%",
          secondaryColor: "200 72% 36%",
        },
        configuration: {
          timezone: "America/Toronto",
          locale: "en-CA",
          vertical: "Seasonal Promotions",
        },
      },
    ],
  },
] as const;

const users = [
  {
    key: "platform-admin",
    email: "admin@lucidmarketer.dev",
    firstName: "Lucid",
    lastName: "Admin",
    globalRoles: ["platform_admin"] as const,
  },
  {
    key: "northstar-owner",
    email: "owner@northstar.demo",
    firstName: "Ava",
    lastName: "Patel",
    globalRoles: [] as const,
  },
  {
    key: "northstar-team",
    email: "team@northstar.demo",
    firstName: "Noah",
    lastName: "Kim",
    globalRoles: [] as const,
  },
  {
    key: "bluepeak-owner",
    email: "owner@bluepeak.demo",
    firstName: "Elena",
    lastName: "Rivera",
    globalRoles: [] as const,
  },
] as const;

const ensureUser = async (
  definition: (typeof users)[number],
  passwordHash: string,
) => {
  const user = await UserModel.findOneAndUpdate(
    {
      email: definition.email,
      deletedAt: null,
    },
    {
      $set: {
        firstName: definition.firstName,
        lastName: definition.lastName,
        passwordHash,
        globalRoles: [...definition.globalRoles],
        status: "active",
        metadata: seededMetadata(`user:${definition.key}`),
        schemaVersion: 1,
        deletedAt: null,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!user) {
    throw new Error(`Failed to upsert user ${definition.email}`);
  }

  return user;
};

const ensureCompany = async (definition: (typeof tenants)[number]) => {
  const company = await CompanyModel.findOneAndUpdate(
    {
      slug: definition.slug,
      deletedAt: null,
    },
    {
      $set: {
        name: definition.name,
        primaryContactEmail: definition.primaryContactEmail,
        branding: definition.branding,
        configuration: definition.configuration,
        metadata: seededMetadata(`company:${definition.key}`),
        schemaVersion: 1,
        deletedAt: null,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!company) {
    throw new Error(`Failed to upsert company ${definition.slug}`);
  }

  return company;
};

const ensureBusiness = async ({
  companyId,
  companyKey,
  definition,
}: {
  companyId: mongoose.Types.ObjectId;
  companyKey: string;
  definition: (typeof tenants)[number]["businesses"][number];
}) => {
  const business = await BusinessModel.findOneAndUpdate(
    {
      companyId,
      slug: definition.slug,
      deletedAt: null,
    },
    {
      $set: {
        name: definition.name,
        primaryContactEmail: definition.primaryContactEmail,
        status: "active",
        branding: definition.branding,
        configuration: definition.configuration,
        onboardingCompletedAt: new Date(),
        metadata: seededMetadata(`business:${companyKey}:${definition.key}`),
        schemaVersion: 1,
        deletedAt: null,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!business) {
    throw new Error(`Failed to upsert business ${definition.slug}`);
  }

  return business;
};

const ensureRoleMapping = async ({
  companyId,
  businessId,
  invitedEmail,
  role,
  userId,
  invitedByUserId,
  permissions,
  status,
  inviteTokenHash,
  inviteExpiresAt,
  acceptedAt,
  seedKey,
}: {
  companyId: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  invitedEmail: string;
  role: "business_owner" | "team_member";
  userId: mongoose.Types.ObjectId | null;
  invitedByUserId: mongoose.Types.ObjectId | null;
  permissions?: Permission[];
  status: "active" | "invited";
  inviteTokenHash: string | null;
  inviteExpiresAt: Date | null;
  acceptedAt: Date | null;
  seedKey: string;
}) => {
  const roleMapping = await RoleMappingModel.findOneAndUpdate(
    {
      businessId,
      invitedEmail,
      deletedAt: null,
    },
    {
      $set: {
        companyId,
        userId,
        role,
        permissions: resolveRolePermissions(role, permissions),
        status,
        invitedByUserId,
        inviteTokenHash,
        inviteExpiresAt,
        acceptedAt,
        metadata: seededMetadata(seedKey),
        schemaVersion: 1,
        deletedAt: null,
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!roleMapping) {
    throw new Error(`Failed to upsert role mapping ${invitedEmail}`);
  }

  return roleMapping;
};

const removePreviousSeededOperationalData = async (
  businessIds: mongoose.Types.ObjectId[],
) => {
  await Promise.all([
    RoleMappingModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    LeadModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    PageModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    CampaignModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    SocialPostModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    SocialAccountModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
    AnalyticsDataModel.deleteMany({
      businessId: { $in: businessIds },
      "metadata.seedLabel": seedLabel,
    }),
  ]);
};

const buildLeadSeedRows = ({
  businessSlug,
  businessName,
  teamUserId,
  ownerUserId,
}: {
  businessSlug: string;
  businessName: string;
  teamUserId: mongoose.Types.ObjectId;
  ownerUserId: mongoose.Types.ObjectId;
}) => {
  const templates = [
    {
      firstName: "Alicia",
      lastName: "Morgan",
      status: "New" as const,
      source: "Webhook" as const,
      tags: ["enterprise", "inbound"],
      assignedToUserId: teamUserId,
    },
    {
      firstName: "Noah",
      lastName: "Bennett",
      status: "Contacted" as const,
      source: "Page" as const,
      tags: ["demo-request", "priority"],
      assignedToUserId: teamUserId,
    },
    {
      firstName: "Sofia",
      lastName: "Chen",
      status: "Qualified" as const,
      source: "Webhook" as const,
      tags: ["multi-location", "ads"],
      assignedToUserId: ownerUserId,
    },
    {
      firstName: "Marcus",
      lastName: "Hill",
      status: "Lost" as const,
      source: "CSV" as const,
      tags: ["legacy-import"],
      assignedToUserId: null,
    },
    {
      firstName: "Priya",
      lastName: "Singh",
      status: "New" as const,
      source: "Page" as const,
      tags: ["landing-page", "ebook"],
      assignedToUserId: teamUserId,
    },
    {
      firstName: "Daniel",
      lastName: "Wright",
      status: "Contacted" as const,
      source: "CSV" as const,
      tags: ["reactivation"],
      assignedToUserId: ownerUserId,
    },
    {
      firstName: "Harper",
      lastName: "Lopez",
      status: "Qualified" as const,
      source: "Webhook" as const,
      tags: ["high-intent", "retargeting"],
      assignedToUserId: teamUserId,
    },
    {
      firstName: "Owen",
      lastName: "Garcia",
      status: "New" as const,
      source: "Page" as const,
      tags: ["pricing", businessSlug],
      assignedToUserId: null,
    },
  ];

  return templates.map((template, index) => ({
    businessName,
    ...template,
    email: `${template.firstName.toLowerCase()}.${template.lastName.toLowerCase()}+${businessSlug}@example.com`,
    phone: `+1-555-01${String(index + 10).padStart(2, "0")}`,
    assignedAt: template.assignedToUserId ? new Date() : null,
    metadata: seededMetadata(`lead:${businessSlug}:${index + 1}`),
    schemaVersion: 1,
    deletedAt: null,
  }));
};

const buildPageSeedRows = ({
  businessId,
  businessSlug,
  businessName,
}: {
  businessId: mongoose.Types.ObjectId;
  businessSlug: string;
  businessName: string;
}) => [
  {
    businessId,
    name: `${businessName} Lead Capture`,
    slug: `${businessSlug}-lead-capture`,
    htmlContent: `<section><h1>${businessName}</h1><p>Primary demand generation form for ${businessName}.</p></section>`,
    isActive: true,
    metadata: seededMetadata(`page:${businessSlug}:lead-capture`),
    schemaVersion: 1,
    deletedAt: null,
  },
  {
    businessId,
    name: `${businessName} Demo Request`,
    slug: `${businessSlug}-demo-request`,
    htmlContent: `<section><h1>Book a demo</h1><p>High-intent form surface for ${businessName} buyers.</p></section>`,
    isActive: true,
    metadata: seededMetadata(`page:${businessSlug}:demo-request`),
    schemaVersion: 1,
    deletedAt: null,
  },
  {
    businessId,
    name: `${businessName} Webinar Registration`,
    slug: `${businessSlug}-webinar`,
    htmlContent: `<section><h1>Growth briefing</h1><p>Event registration landing page for ${businessName}.</p></section>`,
    isActive: false,
    metadata: seededMetadata(`page:${businessSlug}:webinar`),
    schemaVersion: 1,
    deletedAt: null,
  },
];

const buildCampaignSeedRows = ({
  businessId,
  businessSlug,
  businessName,
}: {
  businessId: mongoose.Types.ObjectId;
  businessSlug: string;
  businessName: string;
}) => [
  {
    businessId,
    name: `${businessName} Pipeline Expansion`,
    goal: `Drive qualified demand for ${businessName}`,
    budget: 68000,
    spentAmount: 41200,
    startDate: new Date("2026-03-01T00:00:00.000Z"),
    endDate: new Date("2026-06-30T00:00:00.000Z"),
    status: "Active" as const,
    channels: ["google_ads", "facebook_ads"],
    metadata: seededMetadata(`campaign:${businessSlug}:pipeline-expansion`),
    schemaVersion: 1,
    deletedAt: null,
  },
  {
    businessId,
    name: `${businessName} ABM Retargeting Sprint`,
    goal: `Warm priority accounts in ${businessName}`,
    budget: 28000,
    spentAmount: 0,
    startDate: new Date("2026-05-01T00:00:00.000Z"),
    endDate: new Date("2026-06-15T00:00:00.000Z"),
    status: "Draft" as const,
    channels: ["linkedin_ads"],
    metadata: seededMetadata(`campaign:${businessSlug}:abm-retargeting`),
    schemaVersion: 1,
    deletedAt: null,
  },
  {
    businessId,
    name: `${businessName} Reactivation Pulse`,
    goal: `Re-engage dormant leads for ${businessName}`,
    budget: 19000,
    spentAmount: 19000,
    startDate: new Date("2026-01-15T00:00:00.000Z"),
    endDate: new Date("2026-02-28T00:00:00.000Z"),
    status: "Completed" as const,
    channels: ["facebook_ads", "linkedin_ads"],
    metadata: seededMetadata(`campaign:${businessSlug}:reactivation-pulse`),
    schemaVersion: 1,
    deletedAt: null,
  },
];

const buildSocialAccountRows = ({
  businessId,
  businessSlug,
}: {
  businessId: mongoose.Types.ObjectId;
  businessSlug: string;
}) => [
  {
    businessId,
    provider: "facebook" as const,
    providerAccountId: `${businessSlug}-facebook-page`,
    accessToken: encrypt(`seed-access-facebook-${businessSlug}`),
    refreshToken: encrypt(`seed-refresh-facebook-${businessSlug}`),
    tokenExpiresAt: new Date("2026-12-31T00:00:00.000Z"),
    metadata: seededMetadata(`social-account:${businessSlug}:facebook`),
    schemaVersion: 1,
    deletedAt: null,
  },
  {
    businessId,
    provider: "linkedin" as const,
    providerAccountId: `${businessSlug}-linkedin-page`,
    accessToken: encrypt(`seed-access-linkedin-${businessSlug}`),
    refreshToken: encrypt(`seed-refresh-linkedin-${businessSlug}`),
    tokenExpiresAt: new Date("2026-12-31T00:00:00.000Z"),
    metadata: seededMetadata(`social-account:${businessSlug}:linkedin`),
    schemaVersion: 1,
    deletedAt: null,
  },
];

const buildPreviousDayMetrics = ({
  leads,
  campaigns,
  pages,
  socialAccountCount,
  scheduledPostCount,
}: {
  leads: ReturnType<typeof buildLeadSeedRows>;
  campaigns: ReturnType<typeof buildCampaignSeedRows>;
  pages: ReturnType<typeof buildPageSeedRows>;
  socialAccountCount: number;
  scheduledPostCount: number;
}) => {
  const leadMetrics = buildLeadMetrics(leads);
  const activeCampaignCount = campaigns.filter(
    (campaign) => campaign.status === "Active",
  ).length;
  const draftCampaignCount = campaigns.filter(
    (campaign) => campaign.status === "Draft",
  ).length;
  const completedCampaignCount = campaigns.filter(
    (campaign) => campaign.status === "Completed",
  ).length;
  const activePageCount = pages.filter((page) => page.isActive).length;

  return {
    leads: {
      total: adjustCount(leadMetrics.total, 2),
      byStatus: {
        New: adjustCount(leadMetrics.byStatus.New, 1),
        Contacted: leadMetrics.byStatus.Contacted,
        Qualified: leadMetrics.byStatus.Qualified,
        Lost: leadMetrics.byStatus.Lost,
      },
      bySource: {
        Webhook: adjustCount(leadMetrics.bySource.Webhook, 1),
        CSV: leadMetrics.bySource.CSV,
        Page: adjustCount(leadMetrics.bySource.Page, 1),
      },
    },
    campaigns: {
      total: campaigns.length,
      byStatus: {
        Draft: draftCampaignCount,
        Active: adjustCount(activeCampaignCount, 1),
        Completed: completedCampaignCount,
      },
    },
    pages: {
      total: pages.length,
      active: adjustCount(activePageCount, 1),
    },
    social: {
      connectedAccounts: adjustCount(socialAccountCount, 1),
      byStatus: {
        Draft: 1,
        Scheduled: adjustCount(scheduledPostCount, 1),
        Published: 1,
        Failed: 1,
      },
    },
  };
};

const runSeed = async () => {
  await connectToDatabase();

  const passwordHash = await hashPassword(demoPassword);

  const seededUsers = await Promise.all(
    users.map(async (definition) => [definition.key, await ensureUser(definition, passwordHash)]),
  );
  const userMap = Object.fromEntries(seededUsers);

  const companyMap = new Map<string, mongoose.Document & { _id: mongoose.Types.ObjectId }>();
  const businessMap = new Map<string, mongoose.Document & { _id: mongoose.Types.ObjectId }>();

  for (const tenant of tenants) {
    const company = await ensureCompany(tenant);
    companyMap.set(tenant.key, company as mongoose.Document & { _id: mongoose.Types.ObjectId });

    for (const businessDefinition of tenant.businesses) {
      const business = await ensureBusiness({
        companyId: company._id,
        companyKey: tenant.key,
        definition: businessDefinition,
      });

      businessMap.set(
        `${tenant.key}:${businessDefinition.key}`,
        business as mongoose.Document & { _id: mongoose.Types.ObjectId },
      );
    }
  }

  await removePreviousSeededOperationalData(
    Array.from(businessMap.values()).map((business) => business._id),
  );

  for (const businessDefinition of tenants[0].businesses) {
    const company = companyMap.get("northstar");
    const business = businessMap.get(`northstar:${businessDefinition.key}`);

    if (!company || !business) {
      throw new Error("Northstar seed context missing");
    }

    await ensureRoleMapping({
      companyId: company._id,
      businessId: business._id,
      invitedEmail: "owner@northstar.demo",
      role: "business_owner",
      userId: (userMap["northstar-owner"] as { _id: mongoose.Types.ObjectId })._id,
      invitedByUserId: (userMap["platform-admin"] as { _id: mongoose.Types.ObjectId })._id,
      status: "active",
      inviteTokenHash: null,
      inviteExpiresAt: null,
      acceptedAt: new Date(),
      seedKey: `role-mapping:northstar-owner:${businessDefinition.key}`,
    });
  }

  for (const businessKey of ["nyc", "london"] as const) {
    const company = companyMap.get("northstar");
    const business = businessMap.get(`northstar:${businessKey}`);

    if (!company || !business) {
      throw new Error("Northstar team seed context missing");
    }

    await ensureRoleMapping({
      companyId: company._id,
      businessId: business._id,
      invitedEmail: "team@northstar.demo",
      role: "team_member",
      userId: (userMap["northstar-team"] as { _id: mongoose.Types.ObjectId })._id,
      invitedByUserId: (userMap["northstar-owner"] as { _id: mongoose.Types.ObjectId })._id,
      permissions: teamManagerPermissions,
      status: "active",
      inviteTokenHash: null,
      inviteExpiresAt: null,
      acceptedAt: new Date(),
      seedKey: `role-mapping:northstar-team:${businessKey}`,
    });
  }

  {
    const company = companyMap.get("northstar");
    const business = businessMap.get("northstar:sydney");

    if (!company || !business) {
      throw new Error("Northstar invite seed context missing");
    }

    await ensureRoleMapping({
      companyId: company._id,
      businessId: business._id,
      invitedEmail: "invitee@northstar.demo",
      role: "team_member",
      userId: null,
      invitedByUserId: (userMap["northstar-owner"] as { _id: mongoose.Types.ObjectId })._id,
      status: "invited",
      inviteTokenHash: "seeded-demo-invite-token",
      inviteExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
      acceptedAt: null,
      seedKey: "role-mapping:northstar-invite",
    });
  }

  for (const businessDefinition of tenants[1].businesses) {
    const company = companyMap.get("bluepeak");
    const business = businessMap.get(`bluepeak:${businessDefinition.key}`);

    if (!company || !business) {
      throw new Error("BluePeak seed context missing");
    }

    await ensureRoleMapping({
      companyId: company._id,
      businessId: business._id,
      invitedEmail: "owner@bluepeak.demo",
      role: "business_owner",
      userId: (userMap["bluepeak-owner"] as { _id: mongoose.Types.ObjectId })._id,
      invitedByUserId: (userMap["platform-admin"] as { _id: mongoose.Types.ObjectId })._id,
      status: "active",
      inviteTokenHash: null,
      inviteExpiresAt: null,
      acceptedAt: new Date(),
      seedKey: `role-mapping:bluepeak-owner:${businessDefinition.key}`,
    });
  }

  for (const tenant of tenants) {
    for (const businessDefinition of tenant.businesses) {
      const business = businessMap.get(`${tenant.key}:${businessDefinition.key}`);

      if (!business) {
        throw new Error(`Seed business missing for ${tenant.key}:${businessDefinition.key}`);
      }

      const ownerUser =
        tenant.key === "northstar"
          ? (userMap["northstar-owner"] as { _id: mongoose.Types.ObjectId })
          : (userMap["bluepeak-owner"] as { _id: mongoose.Types.ObjectId });
      const teamUser = (userMap["northstar-team"] as { _id: mongoose.Types.ObjectId });

      const leads = buildLeadSeedRows({
        businessSlug: businessDefinition.slug,
        businessName: businessDefinition.name,
        teamUserId: teamUser._id,
        ownerUserId: ownerUser._id,
      }).map((lead) => ({
        businessId: business._id,
        ...lead,
      }));

      const pages = buildPageSeedRows({
        businessId: business._id,
        businessSlug: businessDefinition.slug,
        businessName: businessDefinition.name,
      });

      const campaigns = buildCampaignSeedRows({
        businessId: business._id,
        businessSlug: businessDefinition.slug,
        businessName: businessDefinition.name,
      });

      await LeadModel.insertMany(leads);
      await PageModel.insertMany(pages);
      await CampaignModel.insertMany(campaigns);

      const socialAccounts = await SocialAccountModel.insertMany(
        buildSocialAccountRows({
          businessId: business._id,
          businessSlug: businessDefinition.slug,
        }),
      );

      const socialPostRows = [
        {
          businessId: business._id,
          accountId: socialAccounts[0]._id,
          content: `${businessDefinition.name} weekly performance snapshot is ready for review.`,
          mediaUrls: [],
          scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 4),
          status: "Scheduled" as const,
          metadata: seededMetadata(`social-post:${businessDefinition.slug}:scheduled`),
          schemaVersion: 1,
          deletedAt: null,
        },
        {
          businessId: business._id,
          accountId: socialAccounts[1]._id,
          content: `${businessDefinition.name} paid media learnings are being prepared for a long-form post.`,
          mediaUrls: [],
          scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 28),
          status: "Draft" as const,
          metadata: seededMetadata(`social-post:${businessDefinition.slug}:draft`),
          schemaVersion: 1,
          deletedAt: null,
        },
        {
          businessId: business._id,
          accountId: socialAccounts[1]._id,
          content: `${businessDefinition.name} just published a campaign performance recap across key channels.`,
          mediaUrls: [],
          scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
          status: "Published" as const,
          metadata: seededMetadata(`social-post:${businessDefinition.slug}:published`),
          schemaVersion: 1,
          deletedAt: null,
        },
        {
          businessId: business._id,
          accountId: socialAccounts[0]._id,
          content: `${businessDefinition.name} attempted a product update post that failed due to provider-side validation.`,
          mediaUrls: [],
          scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
          status: "Failed" as const,
          metadata: seededMetadata(`social-post:${businessDefinition.slug}:failed`),
          schemaVersion: 1,
          deletedAt: null,
        },
      ];

      await SocialPostModel.insertMany(socialPostRows);

      const yesterday = new Date(startOfUtcDay(new Date()).getTime() - 24 * 60 * 60 * 1000);
      const previousMetrics = buildPreviousDayMetrics({
        leads,
        campaigns,
        pages,
        socialAccountCount: socialAccounts.length,
        scheduledPostCount: socialPostRows.filter(
          (post) => post.status === "Scheduled",
        ).length,
      });

      await AnalyticsDataModel.findOneAndUpdate(
        {
          businessId: business._id,
          snapshotDate: yesterday,
          scope: "dashboard",
          deletedAt: null,
        },
        {
          $set: {
            metrics: previousMetrics,
            metadata: seededMetadata(`analytics:${businessDefinition.slug}:previous-day`),
            schemaVersion: 1,
            deletedAt: null,
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        },
      );
    }
  }

  console.log("\nLucidMarketer demo seed complete.\n");
  console.log("Login credentials:");
  console.log(`- Platform Admin: admin@lucidmarketer.dev / ${demoPassword}`);
  console.log(`- Company Owner: owner@northstar.demo / ${demoPassword}`);
  console.log(`- Team Member: team@northstar.demo / ${demoPassword}`);
  console.log(`- Secondary Owner: owner@bluepeak.demo / ${demoPassword}`);
  console.log("\nSeeded tenants:");
  console.log("- Northstar Group: New York Flagship, London Growth Lab, Sydney Performance Hub");
  console.log("- BluePeak Retail: Austin Demand Studio, Toronto Conversion Desk");
  console.log("\nRerunning this script refreshes only the demo-tagged mock data.");
};

void runSeed()
  .catch((error: unknown) => {
    console.error("Failed to seed LucidMarketer demo data", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
