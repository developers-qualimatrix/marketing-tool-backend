import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'OWNER' | 'MEMBER';
  createdAt: Date;
  updatedAt: Date;
  matchPassword(password: string): Promise<boolean>;
}

export interface IBusiness extends Document {
  name: string;
  ownerId: Types.ObjectId;
  settings: {
    googleAnalyticsId?: string;
    [key: string]: any;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ITeamMember extends Document {
  userId: Types.ObjectId;
  businessId: Types.ObjectId;
  role: 'OWNER' | 'MEMBER';
  permissions: {
    leads: boolean;
    campaigns: boolean;
    analytics: boolean;
    social: boolean;
    pages: boolean;
  };
}

export interface ILead extends Document {
  businessId: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CLOSED';
  score: number;
  source?: string;
  createdAt: Date;
}

export interface ICampaign extends Document {
  businessId: Types.ObjectId;
  name: string;
  type: 'EMAIL' | 'SOCIAL' | 'ADS' | 'REFERRAL';
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  budget?: number;
  results: Record<string, any>;
}

export interface ISocialAccount extends Document {
  businessId: Types.ObjectId;
  platform: 'FACEBOOK' | 'INSTAGRAM' | 'TWITTER' | 'LINKEDIN' | 'YOUTUBE';
  platformId: string;
  name: string;
  avatarUrl?: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

export interface ISocialPost extends Document {
  businessId: Types.ObjectId;
  platform: 'FACEBOOK' | 'INSTAGRAM' | 'TWITTER' | 'LINKEDIN' | 'YOUTUBE';
  content: string;
  mediaUrls?: string[];
  scheduledDate?: Date;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
  platformPostIds?: string[]; // IDs from the social platforms
  error?: string;
}

export interface IAnalyticsData extends Document {
  businessId: Types.ObjectId;
  type: string;
  value: number;
  date: Date;
  metadata?: Record<string, any>;
}

export interface IPage extends Document {
  businessId: Types.ObjectId;
  title: string;
  slug: string;
  content: any;
  status: 'DRAFT' | 'PUBLISHED';
  createdAt: Date;
  updatedAt: Date;
}
