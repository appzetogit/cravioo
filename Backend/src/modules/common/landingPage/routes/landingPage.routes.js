import express from 'express';
import { upload } from '../../../../middleware/upload.js';
import { cacheResponse, invalidateCache } from '../../../../middleware/cache.js';
import { authMiddleware, checkPermission } from '../../../../core/auth/auth.middleware.js';
import { requireRoles } from '../../../../core/roles/role.middleware.js';
import {
    getAdminLandingPageController,
    updateAdminLandingPageController,
    uploadAdminLandingPageImageController,
    getPublicLandingPageController
} from '../controllers/landingPage.controller.js';

const router = express.Router();

const LANDING_PAGE_PERM = 'food::website_landing_page::page';
const adminLandingPage = (action) => [
    authMiddleware,
    requireRoles('ADMIN', 'EMPLOYEE'),
    checkPermission(LANDING_PAGE_PERM, action)
];

const invalidatePublicCacheOnSuccess = (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body) => {
        if (res.statusCode < 400) {
            invalidateCache('public_landing_page*').catch(() => {});
        }
        return originalJson(body);
    };
    next();
};

// Public — no auth required, consumed by the website's root landing page.
router.get('/public', cacheResponse(300, 'public_landing_page'), getPublicLandingPageController);

// Admin
router.get('/', ...adminLandingPage('view'), getAdminLandingPageController);
router.put('/', ...adminLandingPage('edit'), invalidatePublicCacheOnSuccess, updateAdminLandingPageController);
router.post(
    '/image',
    ...adminLandingPage('edit'),
    upload.single('image'),
    invalidatePublicCacheOnSuccess,
    uploadAdminLandingPageImageController
);

export default router;
