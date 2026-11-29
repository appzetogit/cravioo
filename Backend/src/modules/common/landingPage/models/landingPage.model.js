import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
    { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
    { _id: false }
);

const featureCardSchema = new mongoose.Schema(
    {
        icon: { type: String, default: 'Utensils' },
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 }
    },
    { _id: false }
);

const statSchema = new mongoose.Schema(
    {
        label: { type: String, default: '' },
        value: { type: String, default: '' },
        order: { type: Number, default: 0 }
    },
    { _id: false }
);

const landingPageSchema = new mongoose.Schema(
    {
        /** Master on/off switch — when false, the public `/` route falls back to the app redirect. */
        enabled: { type: Boolean, default: false },

        brand: {
            name: { type: String, default: 'Cravioo' },
            tagline: { type: String, default: 'Food delivery, done right.' },
            logo: { type: imageSchema, default: () => ({}) },
            primaryColor: { type: String, default: '#32C45A' },
            secondaryColor: { type: String, default: '#0a0a0a' }
        },

        hero: {
            heading: { type: String, default: 'Delicious food, delivered fast' },
            subheading: { type: String, default: 'Order from your favourite restaurants and get it delivered to your doorstep.' },
            image: { type: imageSchema, default: () => ({}) },
            primaryCtaLabel: { type: String, default: 'Order Now' }
        },

        features: { type: [featureCardSchema], default: [] },
        stats: { type: [statSchema], default: [] },

        appLinks: {
            playStoreUrl: { type: String, default: '' },
            appStoreUrl: { type: String, default: '' }
        },

        loginLinks: {
            userLoginPath: { type: String, default: '/user/auth/login' },
            restaurantLoginPath: { type: String, default: '/food/restaurant/login' },
            deliveryLoginPath: { type: String, default: '/food/delivery/login' }
        },

        footer: {
            copyrightText: { type: String, default: '' }
        },

        updatedBy: { type: mongoose.Schema.Types.ObjectId, default: null }
    },
    { collection: 'common_landing_page', timestamps: true }
);

export const LandingPage = mongoose.model('LandingPage', landingPageSchema, 'common_landing_page');
