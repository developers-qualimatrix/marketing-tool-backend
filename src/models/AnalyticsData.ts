import mongoose, { Schema } from 'mongoose';
import { IAnalyticsData } from '../types';

const analyticsDataSchema: Schema<IAnalyticsData> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    type: { type: String, required: true },
    value: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    metadata: { type: Object },
}, { timestamps: true });

export default mongoose.model<IAnalyticsData>('AnalyticsData', analyticsDataSchema);
