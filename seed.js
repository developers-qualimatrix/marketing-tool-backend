const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');
const Business = require('./src/models/Business');
const TeamMember = require('./src/models/TeamMember');
const Lead = require('./src/models/Lead');
const Campaign = require('./src/models/Campaign');
const SocialPost = require('./src/models/SocialPost');
const AnalyticsData = require('./src/models/AnalyticsData');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/marketing-platform');
        
        console.log('Clearing database...');
        await User.deleteMany();
        await Business.deleteMany();
        await TeamMember.deleteMany();
        await Lead.deleteMany();
        await Campaign.deleteMany();
        await SocialPost.deleteMany();
        await AnalyticsData.deleteMany();

        // 1. Create Admin User
        const admin = await User.create({
            name: 'Vikas Narwariya',
            email: 'vikas@test.com',
            password: 'password123',
            role: 'ADMIN'
        });

        // 2. Create Primary Business
        const biz = await Business.create({
            name: 'Acme Corp',
            ownerId: admin._id,
        });

        // 3. Create Team Membership
        await TeamMember.create({
            userId: admin._id,
            businessId: biz._id,
            role: 'OWNER'
        });

        // 4. Create Sample Leads
        await Lead.create([
            { businessId: biz._id, name: 'Sarah Barkin', email: 's.barkin@logistics.com', status: 'QUALIFIED', score: 88, source: 'Website' },
            { businessId: biz._id, name: 'Michael Hughes', email: 'm.hughes@fintech.io', status: 'NEW', score: 32, source: 'Facebook' },
            { businessId: biz._id, name: 'Jessica Lane', email: 'jessica.lane@cloudscale.net', status: 'CONTACTED', score: 64, source: 'LinkedIn' },
            { businessId: biz._id, name: 'David Kim', email: 'dkim@nexusenergy.co', status: 'CLOSED', score: 95, source: 'Website' },
            { businessId: biz._id, name: 'Emma Wilson', email: 'emma.w@retailer.com', status: 'NEW', score: 45, source: 'Instagram' },
        ]);

        // 5. Create Campaigns
        await Campaign.create([
            { businessId: biz._id, name: 'Q2 Product Launch', type: 'EMAIL', status: 'ACTIVE', budget: 5000 },
            { businessId: biz._id, name: 'Summer Flash Sale', type: 'SOCIAL', status: 'ACTIVE', budget: 2500 },
            { businessId: biz._id, name: 'Search SEO Optimization', type: 'ADS', status: 'PAUSED', budget: 1200 },
            { businessId: biz._id, name: 'Referral Rewards', type: 'REFERRAL', status: 'DRAFT', budget: 800 },
            { businessId: biz._id, name: 'Holiday Campaign 2024', type: 'EMAIL', status: 'COMPLETED', budget: 4500 },
        ]);

        // 6. Create Social Posts
        const now = new Date();
        await SocialPost.create([
            { businessId: biz._id, platform: 'LI', content: 'Exciting news! We are launching our new platform features today. #marketing #saas', status: 'PUBLISHED', scheduledDate: new Date(now.getTime() - 86400000) },
            { businessId: biz._id, platform: 'TW', content: 'Why multi-tenancy matters for your marketing agency. Read our latest blog post.', status: 'PUBLISHED', scheduledDate: new Date(now.getTime() - 172800000) },
            { businessId: biz._id, platform: 'IG', content: 'Behind the scenes at Acme Corp. Our team is working hard to bring you the best experience.', status: 'SCHEDULED', scheduledDate: new Date(now.getTime() + 86400000) },
            { businessId: biz._id, platform: 'FB', content: 'Join our upcoming webinar on lead generation strategies.', status: 'SCHEDULED', scheduledDate: new Date(now.getTime() + 172800000) },
        ]);

        // 7. Create Analytics Data (7 days of traffic)
        const trafficPoints = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(now.getTime() - i * 86400000);
            trafficPoints.push({
                businessId: biz._id,
                date: date.toISOString().split('T')[0],
                type: 'TRAFFIC',
                value: Math.floor(Math.random() * 500) + 100
            });
        }
        await AnalyticsData.create(trafficPoints);

        console.log('Database Seeded Successfully with Full Business Data!');
        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedData();
