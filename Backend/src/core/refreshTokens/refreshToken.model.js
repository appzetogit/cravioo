import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true
        },
        token: {
            type: String,
            required: true,
            unique: true
        },
        /** Session family for rotation + reuse detection (stolen-token revoke). */
        familyId: {
            type: String,
            required: false,
            index: true,
            default: null
        },
        /**
         * Set when this token has just been rotated out. Kept (not deleted) for a short
         * grace window so a near-simultaneous duplicate refresh call (multi-tab, retried
         * request) returns the already-issued replacement instead of being treated as a
         * stolen-token reuse and revoking the whole session family.
         */
        replacedByToken: {
            type: String,
            required: false,
            default: null
        },
        rotatedAt: {
            type: Date,
            required: false,
            default: null
        },
        device: {
            type: String,
            required: false,
            default: null
        },
        ipAddress: {
            type: String,
            required: false,
            default: null
        },
        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        collection: 'food_refresh_tokens',
        timestamps: true
    }
);

// TTL index for automatic expiration
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const FoodRefreshToken = mongoose.model('FoodRefreshToken', refreshTokenSchema);
