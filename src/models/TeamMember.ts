import mongoose, { Schema } from 'mongoose';
import { ITeamMember } from '../types';

const teamMemberSchema: Schema<ITeamMember> = new Schema({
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

export default mongoose.model<ITeamMember>('TeamMember', teamMemberSchema);
