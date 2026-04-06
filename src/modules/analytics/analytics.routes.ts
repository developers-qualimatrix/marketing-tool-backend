import { Router } from 'express';
import { getDashboardInsights } from './analytics.controller';
import { protect } from '../../middleware/auth.middleware';
import { checkRole } from '../../middleware/rbac.middleware';

const router = Router({ mergeParams: true });

router.get('/insights', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getDashboardInsights as any);

export default router;
