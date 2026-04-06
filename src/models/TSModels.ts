import mongoose, { Schema } from 'mongoose';
import { IBusiness } from '../types';

const businessSchema: Schema<IBusiness> = new Schema({
    name: { type: String, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    settings: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model<IBusiness>('Business', businessSchema);

// TeamMember.ts content...
const teamMemberSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    role: { type: String, enum: ['OWNER', 'MEMBER'], default: 'MEMBER' },
    permissions: {
        leads: { type: Boolean, default: true },
        campaigns: { type: Boolean, default: true },
        analytics: { type: Boolean, default: true },
        social: { type: Boolean, default: true },
        pages: { type: Boolean, default: true },
    }
}, { timestamps: true });

// Lead.ts content...
const leadSchema: Schema = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    status: { type: String, enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'], default: 'NEW' },
    score: { type: Number, default: 0 },
    source: { type: String },
}, { timestamps: true });

// Campaign.ts content...
const campaignSchema: Schema = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['EMAIL', 'SOCIAL', 'ADS', 'REFERRAL'], required: true },
    status: { type: String, enum: ['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED'], default: 'DRAFT' },
    budget: { type: Number },
    results: { type: Object, default: {} },
}, { timestamps: true });

// SocialPost.ts content...
const socialPostSchema: Schema = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    platform: { type: String, enum: ['FB', 'TW', 'LI', 'IG'], required: true },
    content: { type: String, required: true },
    scheduledDate: { type: Date },
    status: { type: String, enum: ['SCHEDULED', 'PUBLISHED', 'FAILED'], default: 'SCHEDULED' },
}, { timestamps: true });

// AnalyticsData.ts content...
const analyticsDataSchema: Schema = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    type: { type: String, required: true },
    value: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    metadata: { type: Object },
}, { timestamps: true });

// Page.ts content...
const pageSchema: Schema = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    content: { type: Object, required: true },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
}, { timestamps: true });
