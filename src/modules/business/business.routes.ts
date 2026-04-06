import { Router } from 'express';
import { createBusiness, getBusinesses, getBusinessById, updateBusiness } from './business.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { updateBusinessSchema } from './business.schema';

const router = Router();

router.post('/', protect as any, createBusiness as any);
router.get('/', protect as any, getBusinesses as any);
router.get('/:id', protect as any, getBusinessById as any);
router.put('/:id', protect as any, validate(updateBusinessSchema), updateBusiness as any);

export default router;
