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

const stepSchema = new mongoose.Schema(
    {
        icon: { type: String, default: 'Search' },
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 }
    },
    { _id: false }
);

const galleryItemSchema = new mongoose.Schema(
    {
        image: { type: imageSchema, default: () => ({}) },
        caption: { type: String, default: '' },
        order: { type: Number, default: 0 }
    },
    { _id: false }
);

const testimonialSchema = new mongoose.Schema(
    {
        avatar: { type: imageSchema, default: () => ({}) },
        name: { type: String, default: '' },
        role: { type: String, default: '' },
        quote: { type: String, default: '' },
        rating: { type: Number, default: 5, min: 1, max: 5 },
        order: { type: Number, default: 0 }
    },
    { _id: false }
);

const faqSchema = new mongoose.Schema(
    {
        question: { type: String, default: '' },
        answer: { type: String, default: '' },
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
            badge: { type: String, default: '' },
            heading: { type: String, default: 'Delicious food, delivered fast' },
            subheading: { type: String, default: 'Order from your favourite restaurants and get it delivered to your doorstep.' },
            image: { type: imageSchema, default: () => ({}) },
            primaryCtaLabel: { type: String, default: 'Order Now' }
        },

        features: { type: [featureCardSchema], default: [] },
        stats: { type: [statSchema], default: [] },
        howItWorks: {
            heading: { type: String, default: 'How it works' },
            subheading: { type: String, default: '' },
            steps: { type: [stepSchema], default: [] }
        },
        gallery: {
            heading: { type: String, default: 'Favourites near you' },
            subheading: { type: String, default: '' },
            items: { type: [galleryItemSchema], default: [] }
        },
        testimonials: {
            heading: { type: String, default: 'What our customers say' },
            items: { type: [testimonialSchema], default: [] }
        },
        faqs: {
            heading: { type: String, default: 'Frequently asked questions' },
            items: { type: [faqSchema], default: [] }
        },

        appDownloadBanner: {
            heading: { type: String, default: 'Get the app' },
            subheading: { type: String, default: '' },
            image: { type: imageSchema, default: () => ({}) }
        },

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
