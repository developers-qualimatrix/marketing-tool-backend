import { Router } from 'express';
import { createSocialPost, getSocialPosts, deleteSocialPost, getSocialAccounts, connectAccount, uploadMedia } from './social.controller';
import { protect } from '../../middleware/auth.middleware';
import { checkRole } from '../../middleware/rbac.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';

const router = Router({ mergeParams: true });

router.post('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, createSocialPost as any);
router.get('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getSocialPosts as any);
router.get('/accounts', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getSocialAccounts as any);
router.post('/connect', protect as any, checkRole(['OWNER', 'MEMBER']) as any, connectAccount as any);
router.post('/upload', protect as any, checkRole(['OWNER', 'MEMBER']) as any, uploadMiddleware.single('file'), uploadMedia as any);
router.delete('/:id', protect as any, checkRole(['OWNER', 'MEMBER']) as any, deleteSocialPost as any);

export default router;
