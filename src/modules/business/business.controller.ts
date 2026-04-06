import { Response } from 'express';
import Business from '../../models/Business';
import TeamMember from '../../models/TeamMember';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createBusiness = async (req: AuthRequest, res: Response) => {
    const { name, settings } = req.body;
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    const business = await Business.create({ name, ownerId: req.user._id, settings });
    if (business) {
        await TeamMember.create({ userId: req.user._id, businessId: business._id, role: 'OWNER' });
        res.status(201).json(business);
    } else {
        res.status(400).json({ message: 'Invalid business data' });
    }
};

export const getBusinesses = async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });
    const teamMemberships = await TeamMember.find({ userId: req.user._id }).populate('businessId');
    const businesses = teamMemberships.map(tm => tm.businessId);
    res.json(businesses);
};

export const getBusinessById = async (req: AuthRequest, res: Response) => {
    const business = await Business.findById(req.params.id);
    if (business) {
        res.json(business);
    } else {
        res.status(404).json({ message: 'Business not found' });
    }
};

export const updateBusiness = async (req: AuthRequest, res: Response) => {
    const { name, settings } = req.body;
    try {
        const business = await Business.findById(req.params.id);
        if (business) {
            if (name) business.name = name;
            if (settings) {
                business.settings = { ...(business.settings || {}), ...settings };
            }
            const updatedBusiness = await business.save();
            res.json(updatedBusiness);
        } else {
            res.status(404).json({ message: 'Business not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Error updating business', error: error.message });
    }
};
