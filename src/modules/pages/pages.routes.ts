import { Router } from 'express';
import { createPage, getPages, deletePage } from './pages.controller';
import { generateSitemap } from './sitemap.controller';
import { protect } from '../../middleware/auth.middleware';
import { checkRole } from '../../middleware/rbac.middleware';

const router = Router({ mergeParams: true });

router.post('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, createPage as any);
router.get('/', protect as any, checkRole(['OWNER', 'MEMBER']) as any, getPages as any);
router.get('/sitemap', protect as any, checkRole(['OWNER', 'MEMBER']) as any, generateSitemap as any);
router.delete('/:id', protect as any, checkRole(['OWNER', 'MEMBER']) as any, deletePage as any);

export default router;
