import mongoose, { Schema } from 'mongoose';
import { IPage } from '../types';

const pageSchema: Schema<IPage> = new Schema({
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    content: { type: Object, required: true },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT' },
}, { timestamps: true });

export default mongoose.model<IPage>('Page', pageSchema);
