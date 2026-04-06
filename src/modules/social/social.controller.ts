import { Response } from 'express';
import { Types } from 'mongoose';
import SocialPost from '../../models/SocialPost';
import SocialAccount from '../../models/SocialAccount';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as socialService from './social.service';

/**
 * Creates and (optionally) schedules a social post.
 */
export const createSocialPost = async (req: AuthRequest, res: Response) => {
    const { platform, content, scheduledDate, status, mediaUrls } = req.body;
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const post = await SocialPost.create({
            businessId: new Types.ObjectId(businessId),
            platform,
            content,
            scheduledDate,
            mediaUrls: mediaUrls || [],
            status: status || 'DRAFT'
        });

        // 📝 If the status is PUBLISHED (immediately), trigger the service but don't block response
        if (post.status === 'PUBLISHED') {
            socialService.publishToSocial(post as any);
        }

        res.status(201).json(post);
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating social post', error: error.message });
    }
};

/**
 * Lists connected social accounts for a business.
 */
export const getSocialAccounts = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const accounts = await SocialAccount.find({ businessId: new Types.ObjectId(businessId) });
        res.json(accounts);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching social accounts', error: error.message });
    }
};

/**
 * Simulated OAuth connection for a social platform.
 */
export const connectAccount = async (req: AuthRequest, res: Response) => {
    const { platform } = req.body;
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const account = await socialService.connectSocialAccount(businessId, platform);
        res.status(201).json(account);
    } catch (error: any) {
        res.status(500).json({ message: 'Error connecting social account', error: error.message });
    }
};

export const getSocialPosts = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const posts = await SocialPost.find({ businessId: new Types.ObjectId(businessId) }).sort({ createdAt: -1 });
        res.json(posts);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching social posts', error: error.message });
    }
};

export const deleteSocialPost = async (req: AuthRequest, res: Response) => {
    try {
        const post = await SocialPost.findByIdAndDelete(req.params.id);
        if (post) {
            res.json({ message: 'Post deleted successfully' });
        } else {
            res.status(404).json({ message: 'Post not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: 'Error deleting post', error: error.message });
    }
};

/**
 * Handles image/file uploads for social media posts.
 */
export const uploadMedia = async (req: AuthRequest, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        // Construct the full URL for the uploaded file
        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const host = req.get('host');
        const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

        res.json({
            url: fileUrl,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size
        });
    } catch (error: any) {
        res.status(500).json({ message: 'Error processing upload', error: error.message });
    }
};
