import mongoose, { Schema } from 'mongoose';
import { ISocialAccount } from '../types';

const socialAccountSchema: Schema<ISocialAccount> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    platform: { type: String, enum: ['FACEBOOK', 'INSTAGRAM', 'TWITTER', 'LINKEDIN', 'YOUTUBE'], required: true },
    platformId: { type: String, required: true },
    name: { type: String, required: true },
    avatarUrl: { type: String },
    accessToken: { type: String, required: true },
    refreshToken: { type: String },
    expiresAt: { type: Date },
    metadata: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model<ISocialAccount>('SocialAccount', socialAccountSchema);
