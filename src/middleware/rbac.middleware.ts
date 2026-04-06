import { Response, NextFunction } from 'express';
import TeamMember from '../models/TeamMember';
import { AuthRequest } from './auth.middleware';

const checkRole = (roles: string[]) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        const businessId = req.params.businessId || req.body.businessId || req.headers['x-business-id'];
        
        if (!businessId) {
            return res.status(400).json({ message: 'Business ID is required for this action' });
        }

        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized, user missing' });
        }

        const member = await TeamMember.findOne({ userId: req.user._id, businessId });

        if (!member) {
            return res.status(403).json({ message: 'Access denied: not a member of this business' });
        }

        if (roles.includes(member.role)) {
            next();
        } else {
            res.status(403).json({ message: 'Access denied: insufficient permissions' });
        }
    };
};

export { checkRole };
