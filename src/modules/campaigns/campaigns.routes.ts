import { Router } from 'express';
import { createCampaign, getCampaigns, updateCampaign } from './campaigns.controller';
import { protect } from '../../middleware/auth.middleware';
import { checkRole } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCampaignSchema, updateCampaignSchema } from './campaigns.schema';

const router = Router({ mergeParams: true });

router.post('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, validate(createCampaignSchema), createCampaign as any);
router.get('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getCampaigns as any);
router.put('/:id', protect as any, checkRole(['OWNER', 'MEMBER']) as any, validate(updateCampaignSchema), updateCampaign as any);

export default router;
