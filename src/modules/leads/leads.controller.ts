import { Response } from 'express';
import { Types } from 'mongoose';
import Lead from '../../models/Lead';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createLead = async (req: AuthRequest, res: Response) => {
    const { name, email, phone, status, score, source } = req.body;
    const businessId = req.params.businessId as string;
    const lead = await Lead.create({ 
        businessId: new Types.ObjectId(businessId), 
        name, 
        email, 
        phone, 
        status, 
        score, 
        source 
    });
    res.status(201).json(lead);
};

export const getLeads = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;
    
    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const leads = await Lead.find({ businessId: new Types.ObjectId(businessId) });
        res.json(leads);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching leads', error: error.message });
    }
};

export const updateLead = async (req: AuthRequest, res: Response) => {
    const lead = await Lead.findById(req.params.id);
    if (lead) {
        Object.assign(lead, req.body);
        const updatedLead = await lead.save();
        res.json(updatedLead);
    } else {
        res.status(404).json({ message: 'Lead not found' });
    }
};
