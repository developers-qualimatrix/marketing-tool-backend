import { Response } from 'express';
import { Types } from 'mongoose';
import { AuthRequest } from '../../middleware/auth.middleware';
import Lead from '../../models/Lead';
import Campaign from '../../models/Campaign';
import SocialPost from '../../models/SocialPost';
import AnalyticsData from '../../models/AnalyticsData';

export const getDashboardInsights = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    const bId = new Types.ObjectId(businessId);

    try {
        // 1. Lead Funnel Aggregation
        const leadStats = await Lead.aggregate([
            { $match: { businessId: bId } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const funnel = {
            total: await Lead.countDocuments({ businessId: bId }),
            new: leadStats.find(s => s._id === 'NEW')?.count || 0,
            qualified: leadStats.find(s => s._id === 'QUALIFIED')?.count || 0,
            closed: leadStats.find(s => s._id === 'CLOSED')?.count || 0,
        };

        // 2. Campaign Overview
        const activeCampaigns = await Campaign.countDocuments({ businessId: bId, status: 'ACTIVE' });
        const totalBudget = await Campaign.aggregate([
            { $match: { businessId: bId } },
            { $group: { _id: null, total: { $sum: '$budget' } } }
        ]);

        // 3. Social Metrics (Mock/Aggregation)
        const socialStats = await SocialPost.aggregate([
            { $match: { businessId: bId } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // 4. Analytics Trends (Recent traffic)
        const trafficData = await AnalyticsData.find({ businessId: bId, type: 'TRAFFIC' })
            .sort({ date: -1 })
            .limit(7);

        // 5. GA-Specific Metrics (Latest daily snapshots)
        const getLatest = async (type: string) => {
            const doc = await AnalyticsData.findOne({ businessId: bId, type }).sort({ date: -1 });
            return doc?.value || 0;
        };

        const sessions = await getLatest('SESSIONS');
        const pageViews = await getLatest('PAGE_VIEWS');
        // 5. Aggregate GA-grade metrics (Sessions, Bounce, etc.)
        const gaMetricsData = await AnalyticsData.find({ 
            businessId: bId, 
            type: { $in: ['SESSIONS', 'PAGE_VIEWS', 'BOUNCE_RATE', 'AVG_DURATION', 'ACQUISITION_SOURCE', 'DEVICE_BREAKDOWN', 'SEARCH_KEYWORD', 'GEOGRAPHY', 'CONVERSION'] } 
        });

        const gaMetrics = {
            sessions: gaMetricsData.find(d => d.type === 'SESSIONS')?.value || 0,
            pageViews: gaMetricsData.find(d => d.type === 'PAGE_VIEWS')?.value || 0,
            bounceRate: gaMetricsData.find(d => d.type === 'BOUNCE_RATE')?.value || 0,
            avgDuration: gaMetricsData.find(d => d.type === 'AVG_DURATION')?.value || 0,
            acquisition: gaMetricsData.filter(d => d.type === 'ACQUISITION_SOURCE').map(d => ({ source: d.metadata?.source, value: d.value })),
            devices: gaMetricsData.filter(d => d.type === 'DEVICE_BREAKDOWN').map(d => ({ device: d.metadata?.device, value: d.value })),
            keywords: gaMetricsData.filter(d => d.type === 'SEARCH_KEYWORD').map(d => ({ 
                term: d.metadata?.term, 
                clicks: d.value, 
                impressions: d.metadata?.impressions, 
                ctr: d.metadata?.ctr,
                position: d.metadata?.position
            })),
            geo: gaMetricsData.filter(d => d.type === 'GEOGRAPHY').map(d => ({ 
                country: d.metadata?.country, 
                users: d.metadata?.users, 
                sessions: d.value,
                bounceRate: d.metadata?.bounceRate
            })),
            conversions: gaMetricsData.filter(d => d.type === 'CONVERSION').map(d => ({ 
                event: d.metadata?.event, 
                count: d.value, 
                rate: d.metadata?.rate 
            }))
        };

        res.json({
            funnel,
            campaigns: {
                active: activeCampaigns,
                totalBudget: totalBudget[0]?.total || 0,
            },
            social: {
                published: socialStats.find(s => s._id === 'PUBLISHED')?.count || 0,
                scheduled: socialStats.find(s => s._id === 'SCHEDULED')?.count || 0,
            },
            trafficTrend: trafficData.map(d => ({ date: d.date, value: d.value })),
            gaMetrics
        });
    } catch (error: any) {
        res.status(500).json({ message: 'Error aggregating dashboard data', error: error.message });
    }
};
