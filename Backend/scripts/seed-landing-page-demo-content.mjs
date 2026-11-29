/**
 * One-time seed: populates the public landing page (common_landing_page) with
 * professional demo copy + stock food photography so admin sees a fully
 * built-out page on first visit instead of an empty shell. Safe to re-run —
 * upserts the singleton document. Does NOT touch `enabled` if a document
 * already exists, so it won't silently flip the page live.
 */
import mongoose from 'mongoose';
import { config } from '../src/config/env.js';
import { LandingPage } from '../src/modules/common/landingPage/models/landingPage.model.js';

const demoContent = {
    brand: {
        name: 'Cravioo',
        tagline: 'Food delivery, done right.',
        primaryColor: '#32C45A',
        secondaryColor: '#0a0a0a',
    },
    hero: {
        badge: 'Now delivering in your city',
        heading: 'Your favourite food, delivered in minutes',
        subheading: 'Order from thousands of restaurants near you and get it delivered hot, fresh, and fast — right to your door.',
        image: { url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop' },
        primaryCtaLabel: 'Order Now',
    },
    stats: [
        { label: 'Orders Delivered', value: '2M+', order: 0 },
        { label: 'Partner Restaurants', value: '5,000+', order: 1 },
        { label: 'Cities Served', value: '50+', order: 2 },
        { label: 'Avg. Delivery Time', value: '28 min', order: 3 },
    ],
    howItWorks: {
        heading: 'How it works',
        subheading: 'Getting your favourite meal delivered has never been easier.',
        steps: [
            { icon: 'Search', title: 'Browse restaurants', description: 'Explore thousands of restaurants and cuisines near you.', order: 0 },
            { icon: 'ShoppingCart', title: 'Place your order', description: 'Pick your dishes, customize, and checkout in seconds.', order: 1 },
            { icon: 'ChefHat', title: 'We prepare it fresh', description: 'The restaurant starts cooking as soon as your order is confirmed.', order: 2 },
            { icon: 'Bike', title: 'Delivered to your door', description: 'Track your rider in real time until it arrives, piping hot.', order: 3 },
        ],
    },
    features: [
        { icon: 'Clock', title: 'Lightning fast delivery', description: 'Most orders arrive in under 30 minutes, hot and fresh.', order: 0 },
        { icon: 'Shield', title: 'Safe & hygienic', description: 'Every partner restaurant is verified for quality and hygiene.', order: 1 },
        { icon: 'Wallet', title: 'Best prices guaranteed', description: 'Exclusive deals and discounts you won’t find anywhere else.', order: 2 },
        { icon: 'Award', title: 'Top-rated restaurants', description: 'Curated selection of the best-loved restaurants in your city.', order: 3 },
    ],
    gallery: {
        heading: 'Favourites near you',
        subheading: 'A taste of what you can order right now.',
        items: [
            { image: { url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop' }, caption: 'Gourmet Burgers', order: 0 },
            { image: { url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop' }, caption: 'Wood-fired Pizza', order: 1 },
            { image: { url: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?q=80&w=800&auto=format&fit=crop' }, caption: 'Authentic Biryani', order: 2 },
            { image: { url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop' }, caption: 'Fresh Sushi', order: 3 },
            { image: { url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800&auto=format&fit=crop' }, caption: 'Cafe & Desserts', order: 4 },
        ],
    },
    testimonials: {
        heading: 'What our customers say',
        items: [
            { name: 'Priya Sharma', role: 'Regular customer', quote: 'Cravioo has completely changed how I order food. The delivery is always on time and the food arrives hot!', rating: 5, order: 0 },
            { name: 'Rahul Verma', role: 'Food enthusiast', quote: 'Amazing variety of restaurants and the app is so easy to use. My go-to for every meal.', rating: 5, order: 1 },
            { name: 'Ananya Iyer', role: 'Busy professional', quote: 'Fast, reliable, and the customer support is excellent whenever I need help with an order.', rating: 4, order: 2 },
        ],
    },
    faqs: {
        heading: 'Frequently asked questions',
        items: [
            { question: 'How long does delivery usually take?', answer: 'Most orders are delivered within 25-35 minutes, depending on your location and the restaurant’s preparation time.', order: 0 },
            { question: 'What payment methods are accepted?', answer: 'We accept credit/debit cards, UPI, net banking, wallets, and cash on delivery in select areas.', order: 1 },
            { question: 'Can I track my order in real time?', answer: 'Yes — once your order is confirmed, you can track your delivery partner live on the map right from the app.', order: 2 },
            { question: 'How do I become a delivery partner or restaurant partner?', answer: 'Tap "Become a partner" or "Become a rider" above to sign up — our onboarding takes just a few minutes.', order: 3 },
        ],
    },
    appDownloadBanner: {
        heading: 'Get the Cravioo app',
        subheading: 'Order faster, track live, and unlock app-only deals. Available on Android and iOS.',
    },
    footer: {
        copyrightText: `© ${new Date().getFullYear()} Cravioo. All rights reserved.`,
    },
};

async function run() {
    await mongoose.connect(config.mongodbUri || process.env.MONGODB_URI);

    const existing = await LandingPage.findOne();
    if (existing) {
        await LandingPage.updateOne({}, { $set: demoContent });
        console.log('Updated existing landing page document with demo content (enabled flag untouched).');
    } else {
        await LandingPage.create(demoContent);
        console.log('Created landing page document with demo content.');
    }

    await mongoose.disconnect();
}

run().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
