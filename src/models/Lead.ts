import mongoose, { Schema } from 'mongoose';
import { ILead } from '../types';

const leadSchema: Schema<ILead> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    status: { type: String, enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'], default: 'NEW' },
    score: { type: Number, default: 0 },
    source: { type: String },
}, { timestamps: true });

export default mongoose.model<ILead>('Lead', leadSchema);
