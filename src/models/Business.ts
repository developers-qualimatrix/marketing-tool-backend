import mongoose, { Schema } from 'mongoose';
import { IBusiness } from '../types';

const businessSchema: Schema<IBusiness> = new Schema({
    name: { type: String, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    settings: {
        googleAnalyticsId: { type: String },
    },
}, { timestamps: true });

export default mongoose.model<IBusiness>('Business', businessSchema);
