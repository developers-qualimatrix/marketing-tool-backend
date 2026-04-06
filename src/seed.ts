import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Business from './models/Business';
import TeamMember from './models/TeamMember';
import Lead from './models/Lead';
import Campaign from './models/Campaign';
import AnalyticsData from './models/AnalyticsData';
import SocialPost from './models/SocialPost';
import Page from './models/Page';

dotenv.config();

const seedData = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/marketing-platform';
        await mongoose.connect(mongoUri);
        
        console.log('Clearing database...');
        await User.deleteMany({});
        await Business.deleteMany({});
        await TeamMember.deleteMany({});
        await Lead.deleteMany({});
        await Campaign.deleteMany({});
        await AnalyticsData.deleteMany({});
        await SocialPost.deleteMany({});

        // 1. Create Admin User
        const admin = await User.create({
            name: 'Vikas Narwariya',
            email: 'vikas@test.com',
            password: 'password123',
            role: 'ADMIN'
        });

        // 2. Create Businesses
        const biz1 = await Business.create({ name: 'Acme Corp', ownerId: admin._id });
        const biz2 = await Business.create({ name: 'Globex Inc', ownerId: admin._id });

        // 3. Create Team Memberships
        await TeamMember.create([
            { userId: admin._id, businessId: biz1._id, role: 'OWNER' },
            { userId: admin._id, businessId: biz2._id, role: 'OWNER' }
        ]);

        // 4. Create Sample Leads for Acme
        await Lead.create([
            { businessId: biz1._id, name: 'Sarah Barkin', email: 's.barkin@logistics.com', status: 'QUALIFIED', score: 88, source: 'Website' },
            { businessId: biz1._id, name: 'Michael Hughes', email: 'm.hughes@fintech.io', status: 'NEW', score: 32, source: 'Facebook' },
            { businessId: biz1._id, name: 'Jessica Lane', email: 'jessica.lane@cloudscale.net', status: 'CONTACTED', score: 64, source: 'LinkedIn' },
            { businessId: biz1._id, name: 'David Kim', email: 'dkim@nexusenergy.co', status: 'CLOSED', score: 95, source: 'Website' },
            { businessId: biz1._id, name: 'Emma Wilson', email: 'emma@retail.io', status: 'NEW', score: 45, source: 'Instagram' },
            { businessId: biz1._id, name: 'Robert Chen', email: 'rchen@tech.co', status: 'QUALIFIED', score: 72, source: 'LinkedIn' },
        ]);

        const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);

        // 5. Create Campaigns for Acme
        await Campaign.create([
            { businessId: biz1._id, name: 'Spring Sale 2024', type: 'EMAIL', status: 'ACTIVE', budget: 5000 },
            { businessId: biz1._id, name: 'Facebook Top Funnel', type: 'ADS', status: 'PAUSED', budget: 12000 },
            { businessId: biz1._id, name: 'Community Outreach', type: 'SOCIAL', status: 'ACTIVE', budget: 3500 },
            { businessId: biz1._id, name: 'Q4 Product Teaser', type: 'EMAIL', status: 'DRAFT', budget: 2000 },
        ]);

        // 6. Create Social Posts for Acme
        await SocialPost.create([
            { businessId: biz1._id, platform: 'LI', content: 'Big announcement coming soon!', status: 'PUBLISHED', scheduledDate: yesterday },
            { businessId: biz1._id, platform: 'TW', content: 'We are hiring for our marketing team!', status: 'PUBLISHED', scheduledDate: yesterday },
            { businessId: biz1._id, platform: 'IG', content: 'Design process is everything. Check our new case study.', status: 'SCHEDULED', scheduledDate: new Date(Date.now() + 86400000) },
            { businessId: biz1._id, platform: 'FB', content: 'Join us for the live demo on Friday.', status: 'SCHEDULED', scheduledDate: new Date(Date.now() + 172800000) },
        ]);

        // 7. Create Analytics Data for Acme
        const datasets = [];
        for (let i = 0; i < 10; i++) {
            const date = new Date(); date.setDate(date.getDate() - i);
            datasets.push({ businessId: biz1._id, type: 'TRAFFIC', value: Math.floor(Math.random() * 500) + 1000, date });
        }
        await AnalyticsData.create(datasets);

        // 8. Create Sample Pages for Acme
        await Page.create([
            { businessId: biz1._id, title: 'Summer Collection 2024', slug: 'summer-2024', status: 'PUBLISHED', content: { hero: 'Welcome to Summer' } },
            { businessId: biz1._id, title: 'Black Friday Deals', slug: 'black-friday', status: 'DRAFT', content: { hero: 'Huge Savings' } },
        ]);

        console.log('Database Seeded Successfully (TypeScript)!');
        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedData();
