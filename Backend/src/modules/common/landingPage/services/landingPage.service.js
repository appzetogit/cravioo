import { LandingPage } from '../models/landingPage.model.js';
import { uploadImageBufferDetailed, deleteStoredFile } from '../../../../services/storage.service.js';

export const getLandingPage = async () => {
    let doc = await LandingPage.findOne().lean();
    if (!doc) {
        doc = (await LandingPage.create({})).toObject();
    }
    return doc;
};

export const updateLandingPage = async (payload, adminId) => {
    const update = { ...payload, updatedBy: adminId || null };
    const doc = await LandingPage.findOneAndUpdate({}, update, {
        new: true,
        upsert: true,
        runValidators: true
    }).lean();
    return doc;
};

/**
 * Uploads a single image for a dotted field path (e.g. "brand.logo", "hero.image"),
 * deletes the previous stored file for that field if one existed, and persists the
 * new { url, publicId } onto the singleton document.
 */
export const uploadLandingPageImage = async (fieldPath, buffer) => {
    const current = await getLandingPage();
    const previous = fieldPath.split('.').reduce((obj, key) => obj?.[key], current);

    const uploaded = await uploadImageBufferDetailed(buffer, 'common/landing-page');
    const updated = await LandingPage.findOneAndUpdate(
        {},
        { $set: { [fieldPath]: { url: uploaded.secure_url, publicId: uploaded.public_id } } },
        { new: true, upsert: true }
    ).lean();

    if (previous?.publicId) {
        await deleteStoredFile(previous.publicId);
    }
    return updated;
};
