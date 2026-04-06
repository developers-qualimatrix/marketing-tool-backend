import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Business from './models/Business';
import TeamMember from './models/TeamMember';
import Lead from './models/Lead';
import Campaign from './models/Campaign';
import AnalyticsData from './models/AnalyticsData';
import SocialAccount from './models/SocialAccount';
import SocialPost from './models/SocialPost';
import Page from './models/Page';

dotenv.config();

const seedManara = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/marketing-platform';
        await mongoose.connect(mongoUri);
        
        console.log('--- Starting Manara Labs Seeding ---');

        // 1. Create/Find Admin User
        let admin = await User.findOne({ email: 'admin@manaralabs.tech' });
        if (!admin) {
            admin = await User.create({
                name: 'Manara Admin',
                email: 'admin@manaralabs.tech',
                password: 'Manara123!',
                role: 'ADMIN'
            });
            console.log('Created Admin User: admin@manaralabs.tech');
        } else {
            console.log('Admin User already exists.');
        }

        // 2. Create Business
        let manaraBiz = await Business.findOne({ name: 'Manara Labs' });
        if (!manaraBiz) {
            manaraBiz = await Business.create({ 
                name: 'Manara Labs', 
                ownerId: admin._id,
                settings: {
                    googleAnalyticsId: 'G-MNRA2026',
                    sector: 'AI & Enterprise Solutions',
                    email: 'support@manaralabs.tech',
                    website: 'https://manaralabs.tech'
                }
            });
            console.log('Created Business: Manara Labs');
        }

        // 3. Team Membership
        const membership = await TeamMember.findOne({ userId: admin._id, businessId: manaraBiz._id });
        if (!membership) {
            await TeamMember.create({ 
                userId: admin._id, 
                businessId: manaraBiz._id, 
                role: 'OWNER' 
            });
            console.log('Linked Admin to Manara Labs');
        }

        // 4. Social Accounts (Simulated with Performance Metadata)
        const socialPlatforms = [
            { platform: 'LINKEDIN', name: 'Manara Labs AI', platformId: 'li_manara_123', followers: 12450, engagement: 4.2 },
            { platform: 'TWITTER', name: '@Manara_Labs', platformId: 'tw_manara_456', followers: 8920, engagement: 2.1 },
            { platform: 'INSTAGRAM', name: 'manara_labs', platformId: 'ig_manara_789', followers: 15300, engagement: 5.8 },
            { platform: 'FACEBOOK', name: 'Manara Labs Official', platformId: 'fb_manara_000', followers: 45200, engagement: 1.2 }
        ];

        for (const sp of socialPlatforms) {
            const exists = await SocialAccount.findOne({ businessId: manaraBiz._id, platform: sp.platform });
            if (!exists) {
                await SocialAccount.create({
                    businessId: manaraBiz._id,
                    platform: sp.platform,
                    platformId: sp.platformId,
                    name: sp.name,
                    accessToken: 'simulated_token_' + Math.random().toString(36).substring(7),
                    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${sp.platform}`,
                    metadata: {
                        followers: sp.followers,
                        engagement: sp.engagement,
                        reach: Math.floor(sp.followers * 1.5)
                    }
                });
                console.log(`Connected ${sp.platform} account with ${sp.followers} followers`);
            } else {
                // Update existing account with high-fidelity metadata
                exists.metadata = {
                    followers: sp.followers,
                    engagement: sp.engagement,
                    reach: Math.floor(sp.followers * 1.5)
                };
                await exists.save();
                console.log(`Updated ${sp.platform} metadata`);
            }
        }

        // 5. Landing Pages
        const pages = [
            { title: 'Manara Labs | Enterprise AI sovereign Solutions', slug: 'home', status: 'PUBLISHED' },
            { title: 'ManaraHire - AI Recruiting Platform', slug: 'manarahire', status: 'PUBLISHED' },
            { title: 'MeetBot - Your Autonomous AI Assistant', slug: 'meetbot', status: 'PUBLISHED' },
            { title: 'Innovation Engine - R&D Powered by AI', slug: 'innovation-engine', status: 'DRAFT' }
        ];

        for (const p of pages) {
            const exists = await Page.findOne({ businessId: manaraBiz._id, slug: p.slug });
            if (!exists) {
                await Page.create({
                    businessId: manaraBiz._id,
                    title: p.title,
                    slug: p.slug,
                    status: p.status,
                    content: { schema: 'v1', hero: `Welcome to ${p.title}` }
                });
                console.log(`Created Page: ${p.title}`);
            }
        }

        // 6. Campaigns
        const campaigns = [
            { name: 'Sovereign LLM Awareness', type: 'SOCIAL', status: 'ACTIVE', budget: 15000 },
            { name: 'ManaraHire Q2 Launch', type: 'ADS', status: 'ACTIVE', budget: 45000 },
            { name: 'MeetBot Beta Signup', type: 'EMAIL', status: 'PAUSED', budget: 5000 },
            { name: 'AI Governance Webinar', type: 'SOCIAL', status: 'DRAFT', budget: 2500 }
        ];

        for (const c of campaigns) {
            const exists = await Campaign.findOne({ businessId: manaraBiz._id, name: c.name });
            if (!exists) {
                await Campaign.create({
                    businessId: manaraBiz._id,
                    name: c.name,
                    type: c.type,
                    status: c.status,
                    budget: c.budget,
                    results: { reach: Math.floor(Math.random() * 10000), engagement: Math.floor(Math.random() * 1000) }
                });
                console.log(`Created Campaign: ${c.name}`);
            }
        }

        // 7. Leads
        const leadNames = [
            'Alice Johnson', 'Bob Smith', 'Charlie Davis', 'Diana Prince', 'Ethan Hunt', 
            'Fiona Gallagher', 'George Miller', 'Hannah Abbott', 'Ian Wright', 'Julia Roberts',
            'Kevin Hart', 'Laura Palmer', 'Mike Ross', 'Nina Williams', 'Oscar Isaac'
        ];
        
        const existingLeads = await Lead.countDocuments({ businessId: manaraBiz._id });
        if (existingLeads < 10) {
            const leads = leadNames.map(name => ({
                businessId: manaraBiz._id,
                name,
                email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
                status: ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'][Math.floor(Math.random() * 4)],
                score: Math.floor(Math.random() * 100),
                source: ['Website', 'LinkedIn', 'Facebook', 'Direct'][Math.floor(Math.random() * 4)]
            }));
            await Lead.create(leads);
            console.log(`Created ${leads.length} sample leads`);
        }

        // 8. Analytics (30 days of growth for basic and GA metrics)
        const existingAnalytics = await AnalyticsData.countDocuments({ businessId: manaraBiz._id });
        if (existingAnalytics < 50) {
            const trends = [];
            const platforms = ['Organic Search', 'Social', 'Direct', 'Referral'];
            const devices = ['Mobile', 'Desktop', 'Tablet'];

            for (let i = 0; i < 30; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                
                // Traffic
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'TRAFFIC',
                    value: Math.floor(Math.random() * 1000) + 2000 - (i * 20),
                    date,
                    metadata: { sessions: Math.floor(Math.random() * 500) }
                });

                // GA Sessions
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'SESSIONS',
                    value: Math.floor(Math.random() * 500) + 800 - (i * 10),
                    date
                });

                // Page Views
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'PAGE_VIEWS',
                    value: Math.floor(Math.random() * 2000) + 3000 - (i * 50),
                    date
                });

                // Bounce Rate (represented as %)
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'BOUNCE_RATE',
                    value: 40 + Math.random() * 10,
                    date
                });

                // Avg Duration (in seconds)
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'AVG_DURATION',
                    value: 120 + Math.random() * 60,
                    date
                });
            }

            // Acquisition Sources (Latest snapshot)
            for (const source of platforms) {
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'ACQUISITION_SOURCE',
                    value: Math.floor(Math.random() * 1000) + 500,
                    date: new Date(),
                    metadata: { source }
                });
            }

            // Device Breakdown (Latest snapshot)
            for (const device of devices) {
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'DEVICE_BREAKDOWN',
                    value: device === 'Mobile' ? 65 : device === 'Desktop' ? 30 : 5,
                    date: new Date(),
                    metadata: { device }
                });
            }

            // --- SEARCH CONSOLE (Keywords) ---
            const keywords = [
                { term: 'AI recruiting platform', clicks: 450, impressions: 12000, position: 2.1 },
                { term: 'autonomous ai agents', clicks: 320, impressions: 8500, position: 1.4 },
                { term: 'sovereign llm enterprise', clicks: 180, impressions: 4200, position: 3.8 },
                { term: 'manarahire reviews', clicks: 120, impressions: 1500, position: 1.1 },
                { term: 'ai workflow automation', clicks: 85, impressions: 5600, position: 5.2 }
            ];

            for (const kw of keywords) {
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'SEARCH_KEYWORD',
                    value: kw.clicks,
                    date: new Date(),
                    metadata: { 
                        term: kw.term, 
                        impressions: kw.impressions, 
                        ctr: (kw.clicks / kw.impressions) * 100,
                        position: kw.position
                    }
                });
            }

            // --- GEOGRAPHY (Countries) ---
            const countries = [
                { country: 'United States', users: 12500, sessions: 18000, bounce: 38 },
                { country: 'United Arab Emirates', users: 8400, sessions: 12000, bounce: 32 },
                { country: 'Germany', users: 6200, sessions: 9500, bounce: 41 },
                { country: 'United Kingdom', users: 5100, sessions: 7200, bounce: 45 },
                { country: 'India', users: 4800, sessions: 6500, bounce: 28 }
            ];

            for (const geo of countries) {
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'GEOGRAPHY',
                    value: geo.sessions,
                    date: new Date(),
                    metadata: { 
                        country: geo.country, 
                        users: geo.users, 
                        bounceRate: geo.bounce 
                    }
                });
            }

            // --- CONVERSIONS ---
            const conversions = [
                { event: 'Demo Request', count: 145, rate: 2.1 },
                { event: 'Waitlist Join', count: 450, rate: 6.5 },
                { event: 'Contact Sales', count: 82, rate: 1.2 }
            ];

            for (const conv of conversions) {
                trends.push({
                    businessId: manaraBiz._id,
                    type: 'CONVERSION',
                    value: conv.count,
                    date: new Date(),
                    metadata: { 
                        event: conv.event, 
                        rate: conv.rate 
                    }
                });
            }

            await AnalyticsData.create(trends);
            console.log('Generated Analytics v3 Data Suite (Keywords, Geo, Conversions)');
        }

        console.log('--- Manara Labs Seeding Completed Successfully ---');
        process.exit(0);
    } catch (error) {
        console.error('Error during Manara seeding:', error);
        process.exit(1);
    }
};

seedManara();
