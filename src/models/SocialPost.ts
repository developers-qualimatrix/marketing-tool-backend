import mongoose, { Schema } from 'mongoose';
import { ISocialPost } from '../types';

const socialPostSchema: Schema<ISocialPost> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    platform: { type: String, enum: ['FACEBOOK', 'INSTAGRAM', 'TWITTER', 'LINKEDIN', 'YOUTUBE'], required: true },
    content: { type: String, required: true },
    mediaUrls: { type: [String], default: [] },
    scheduledDate: { type: Date },
    status: { type: String, enum: ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'FAILED'], default: 'DRAFT' },
    platformPostIds: { type: [String], default: [] },
    error: { type: String }
}, { timestamps: true });

export default mongoose.model<ISocialPost>('SocialPost', socialPostSchema);
