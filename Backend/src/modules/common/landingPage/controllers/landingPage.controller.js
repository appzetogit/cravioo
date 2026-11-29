import {
    getLandingPage,
    updateLandingPage,
    uploadLandingPageImage
} from '../services/landingPage.service.js';
import { sendResponse } from '../../../../utils/response.js';
import { ValidationError } from '../../../../core/auth/errors.js';

const ALLOWED_IMAGE_FIELDS = ['brand.logo', 'hero.image'];

export const getAdminLandingPageController = async (req, res, next) => {
    try {
        const landingPage = await getLandingPage();
        return sendResponse(res, 200, 'Landing page fetched successfully', { landingPage });
    } catch (error) {
        next(error);
    }
};

export const updateAdminLandingPageController = async (req, res, next) => {
    try {
        const payload = req.body || {};
        if (typeof payload !== 'object' || Array.isArray(payload)) {
            throw new ValidationError('Invalid landing page payload');
        }
        const landingPage = await updateLandingPage(payload, req.user?.userId);
        return sendResponse(res, 200, 'Landing page updated successfully', { landingPage });
    } catch (error) {
        next(error);
    }
};

export const uploadAdminLandingPageImageController = async (req, res, next) => {
    try {
        const { field } = req.body || {};
        if (!ALLOWED_IMAGE_FIELDS.includes(field)) {
            throw new ValidationError(`field must be one of: ${ALLOWED_IMAGE_FIELDS.join(', ')}`);
        }
        if (!req.file?.buffer) {
            throw new ValidationError('Image file is required');
        }
        const landingPage = await uploadLandingPageImage(field, req.file.buffer);
        return sendResponse(res, 200, 'Image uploaded successfully', { landingPage });
    } catch (error) {
        next(error);
    }
};

export const getPublicLandingPageController = async (req, res, next) => {
    try {
        const landingPage = await getLandingPage();
        if (!landingPage.enabled) {
            return sendResponse(res, 200, 'Landing page disabled', { landingPage: null });
        }
        return sendResponse(res, 200, 'Landing page fetched successfully', { landingPage });
    } catch (error) {
        next(error);
    }
};
