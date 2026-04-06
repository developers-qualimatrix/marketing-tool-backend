import { Response } from 'express';
import { Types } from 'mongoose';
import Page from '../../models/Page';
import { AuthRequest } from '../../middleware/auth.middleware';

export const createPage = async (req: AuthRequest, res: Response) => {
    const { title, slug, content, status } = req.body;
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const page = await Page.create({
            businessId: new Types.ObjectId(businessId),
            title,
            slug,
            content,
            status: status || 'DRAFT'
        });
        res.status(201).json(page);
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating page', error: error.message });
    }
};

export const getPages = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const pages = await Page.find({ businessId: new Types.ObjectId(businessId) });
        res.json(pages);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching pages', error: error.message });
    }
};

export const deletePage = async (req: AuthRequest, res: Response) => {
    try {
        const page = await Page.findByIdAndDelete(req.params.id);
        if (page) {
            res.json({ message: 'Page deleted successfully' });
        } else {
            res.status(404).json({ message: 'Page not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Error deleting page', error: error.message });
    }
};
