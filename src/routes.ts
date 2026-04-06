import { Router, Request, Response } from 'express';
import authRoutes from './modules/auth/auth.routes';
import businessRoutes from './modules/business/business.routes';
import leadRoutes from './modules/leads/leads.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import campaignRoutes from './modules/campaigns/campaigns.routes';
import socialRoutes from './modules/social/social.routes';
import pageRoutes from './modules/pages/pages.routes';
import { renderPublicPage } from './modules/pages/public.controller';
import { protect } from './middleware/auth.middleware';
import { checkRole } from './middleware/rbac.middleware';

const router = Router();

// Publicly accessible pages (No auth required)
router.get('/p/:businessId/:slug', renderPublicPage as any);

// Auth routes
router.use('/auth', authRoutes);

// Business routes
router.use('/businesses', businessRoutes);

// Nested routes for businesses (Protected by Auth and Business Membership)
router.use('/businesses/:businessId/leads', protect, checkRole(['OWNER', 'MEMBER']), leadRoutes);
router.use('/businesses/:businessId/analytics', protect, checkRole(['OWNER', 'MEMBER']), analyticsRoutes);
router.use('/businesses/:businessId/campaigns', protect, checkRole(['OWNER', 'MEMBER']), campaignRoutes);
router.use('/businesses/:businessId/social', protect, checkRole(['OWNER', 'MEMBER']), socialRoutes);
router.use('/businesses/:businessId/pages', protect, checkRole(['OWNER', 'MEMBER']), pageRoutes);

// Placeholder for other modules
router.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
