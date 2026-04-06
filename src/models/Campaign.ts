import mongoose, { Schema } from 'mongoose';
import { ICampaign } from '../types';

const campaignSchema: Schema<ICampaign> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['EMAIL', 'SOCIAL', 'ADS', 'REFERRAL'], required: true },
    status: { type: String, enum: ['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED'], default: 'DRAFT' },
    budget: { type: Number },
    results: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model<ICampaign>('Campaign', campaignSchema);
