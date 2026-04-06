import { Router } from 'express';
import { createLead, getLeads, updateLead } from './leads.controller';
import { protect } from '../../middleware/auth.middleware';
import { checkRole } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createLeadSchema, updateLeadSchema } from './leads.schema';

const router = Router({ mergeParams: true });

router.post('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, validate(createLeadSchema), createLead as any);
router.get('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getLeads as any);
router.put('/:id', protect as any, checkRole(['OWNER', 'MEMBER']) as any, validate(updateLeadSchema), updateLead as any);

export default router;
