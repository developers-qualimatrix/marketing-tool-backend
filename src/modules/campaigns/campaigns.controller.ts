import { Response } from 'express';
import { Types } from 'mongoose';
import Campaign from '../../models/Campaign';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createCampaign = async (req: AuthRequest, res: Response) => {
    const { name, type, status, budget, results } = req.body;
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const campaign = await Campaign.create({
            businessId: new Types.ObjectId(businessId),
            name,
            type,
            status,
            budget,
            results
        });
        res.status(201).json(campaign);
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating campaign', error: error.message });
    }
};

export const getCampaigns = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const campaigns = await Campaign.find({ businessId: new Types.ObjectId(businessId) });
        res.json(campaigns);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching campaigns', error: error.message });
    }
};

export const updateCampaign = async (req: AuthRequest, res: Response) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (campaign) {
            Object.assign(campaign, req.body);
            const updatedCampaign = await campaign.save();
            res.json(updatedCampaign);
        } else {
            res.status(404).json({ message: 'Campaign not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Error updating campaign', error: error.message });
    }
};
