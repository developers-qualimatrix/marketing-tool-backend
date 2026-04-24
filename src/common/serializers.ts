type IdLike = { toString(): string } | string | null | undefined;

const toIdString = (value: IdLike, fallback = "") => {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value.toString === "function") {
    return value.toString();
  }

  return fallback;
};

const normalizeBranding = (branding: {
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
} = {}) => ({
  logoUrl: branding.logoUrl ?? null,
  primaryColor: branding.primaryColor ?? null,
  secondaryColor: branding.secondaryColor ?? null,
});

export const mapToObject = (value: unknown) => {
  if (value instanceof Map) {
    return Object.fromEntries(value.entries());
  }

  return value ?? {};
};

export const serializeUser = (user: {
  id?: string;
  _id?: IdLike;
  email: string;
  firstName: string;
  lastName: string;
  globalRoles: string[];
  status: string;
  lastLoginAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(user.id ?? user._id),
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  globalRoles: user.globalRoles,
  status: user.status,
  lastLoginAt: user.lastLoginAt ?? null,
  schemaVersion: user.schemaVersion,
  metadata: mapToObject(user.metadata),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const serializeCompany = (company: {
  id?: string;
  _id?: IdLike;
  name: string;
  slug: string;
  primaryContactEmail: string;
  branding: {
    logoUrl?: string | null;
    primaryColor?: string | null;
    secondaryColor?: string | null;
  };
  configuration: unknown;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(company.id ?? company._id),
  name: company.name,
  slug: company.slug,
  primaryContactEmail: company.primaryContactEmail,
  branding: normalizeBranding(company.branding),
  configuration: mapToObject(company.configuration),
  schemaVersion: company.schemaVersion,
  metadata: mapToObject(company.metadata),
  createdAt: company.createdAt,
  updatedAt: company.updatedAt,
});

export const serializeBusiness = (business: {
  id?: string;
  _id?: IdLike;
  companyId: IdLike;
  name: string;
  slug: string;
  primaryContactEmail: string;
  status: string;
  branding: {
    logoUrl?: string | null;
    primaryColor?: string | null;
    secondaryColor?: string | null;
  };
  configuration: unknown;
  onboardingCompletedAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(business.id ?? business._id),
  companyId: toIdString(business.companyId),
  name: business.name,
  slug: business.slug,
  primaryContactEmail: business.primaryContactEmail,
  status: business.status,
  branding: normalizeBranding(business.branding),
  configuration: mapToObject(business.configuration),
  onboardingCompletedAt: business.onboardingCompletedAt ?? null,
  schemaVersion: business.schemaVersion,
  metadata: mapToObject(business.metadata),
  createdAt: business.createdAt,
  updatedAt: business.updatedAt,
});

export const serializeRoleMapping = (roleMapping: {
  id?: string;
  _id?: IdLike;
  userId?: IdLike;
  companyId: IdLike;
  businessId: IdLike;
  invitedEmail: string;
  role: string;
  permissions: string[];
  status: string;
  invitedByUserId?: IdLike;
  inviteExpiresAt?: Date | null;
  acceptedAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(roleMapping.id ?? roleMapping._id),
  userId: roleMapping.userId == null ? null : toIdString(roleMapping.userId),
  companyId: toIdString(roleMapping.companyId),
  businessId: toIdString(roleMapping.businessId),
  invitedEmail: roleMapping.invitedEmail,
  role: roleMapping.role,
  permissions: roleMapping.permissions,
  status: roleMapping.status,
  invitedByUserId:
    roleMapping.invitedByUserId == null
      ? null
      : toIdString(roleMapping.invitedByUserId),
  inviteExpiresAt: roleMapping.inviteExpiresAt ?? null,
  acceptedAt: roleMapping.acceptedAt ?? null,
  schemaVersion: roleMapping.schemaVersion,
  metadata: mapToObject(roleMapping.metadata),
  createdAt: roleMapping.createdAt,
  updatedAt: roleMapping.updatedAt,
});

export const serializeLead = (lead: {
  id?: string;
  _id?: IdLike;
  businessId: IdLike;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  status: string;
  source: string;
  tags?: string[];
  assignedToUserId?: IdLike;
  assignedAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(lead.id ?? lead._id),
  businessId: toIdString(lead.businessId),
  firstName: lead.firstName,
  lastName: lead.lastName,
  email: lead.email,
  phone: lead.phone ?? "",
  status: lead.status,
  source: lead.source,
  tags: lead.tags ?? [],
  assignedToUserId:
    lead.assignedToUserId == null ? null : toIdString(lead.assignedToUserId),
  assignedAt: lead.assignedAt ?? null,
  schemaVersion: lead.schemaVersion,
  metadata: mapToObject(lead.metadata),
  createdAt: lead.createdAt,
  updatedAt: lead.updatedAt,
});

export const serializePage = (page: {
  id?: string;
  _id?: IdLike;
  businessId: IdLike;
  name: string;
  slug: string;
  htmlContent: string;
  isActive: boolean;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(page.id ?? page._id),
  businessId: toIdString(page.businessId),
  name: page.name,
  slug: page.slug,
  htmlContent: page.htmlContent,
  isActive: page.isActive,
  schemaVersion: page.schemaVersion,
  metadata: mapToObject(page.metadata),
  createdAt: page.createdAt,
  updatedAt: page.updatedAt,
});

export const serializeSocialPost = (post: {
  id?: string;
  _id?: IdLike;
  businessId: IdLike;
  accountId: IdLike;
  content: string;
  mediaUrls?: string[];
  scheduledAt: Date;
  status: string;
  providerPostId?: string | null;
  publishedAt?: Date | null;
  engagement?: {
    likes?: number;
    shares?: number;
    comments?: number;
    impressions?: number;
    clicks?: number;
  };
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(post.id ?? post._id),
  businessId: toIdString(post.businessId),
  accountId: toIdString(post.accountId),
  content: post.content,
  mediaUrls: post.mediaUrls ?? [],
  scheduledAt: post.scheduledAt,
  status: post.status,
  providerPostId: post.providerPostId ?? null,
  publishedAt: post.publishedAt ?? null,
  engagement: {
    likes: post.engagement?.likes ?? 0,
    shares: post.engagement?.shares ?? 0,
    comments: post.engagement?.comments ?? 0,
    impressions: post.engagement?.impressions ?? 0,
    clicks: post.engagement?.clicks ?? 0,
  },
  schemaVersion: post.schemaVersion,
  metadata: mapToObject(post.metadata),
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
});

export const serializeCampaign = (campaign: {
  id?: string;
  _id?: IdLike;
  businessId: IdLike;
  name: string;
  goal: string;
  budget: number;
  spentAmount: number;
  startDate: Date;
  endDate?: Date | null;
  status: string;
  channels: string[];
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(campaign.id ?? campaign._id),
  businessId: toIdString(campaign.businessId),
  name: campaign.name,
  goal: campaign.goal,
  budget: campaign.budget,
  spentAmount: campaign.spentAmount,
  startDate: campaign.startDate,
  endDate: campaign.endDate ?? null,
  status: campaign.status,
  channels: campaign.channels,
  schemaVersion: campaign.schemaVersion,
  metadata: mapToObject(campaign.metadata),
  createdAt: campaign.createdAt,
  updatedAt: campaign.updatedAt,
});

export const serializeSocialAccount = (account: {
  id?: string;
  _id?: IdLike;
  businessId: IdLike;
  provider: string;
  providerAccountId: string;
  tokenExpiresAt?: Date | null;
  schemaVersion: number;
  metadata: unknown;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: toIdString(account.id ?? account._id),
  businessId: toIdString(account.businessId),
  provider: account.provider,
  providerAccountId: account.providerAccountId,
  tokenExpiresAt: account.tokenExpiresAt ?? null,
  schemaVersion: account.schemaVersion,
  metadata: mapToObject(account.metadata),
  createdAt: account.createdAt,
  updatedAt: account.updatedAt,
});
