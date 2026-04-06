import cron from 'node-cron';
import SocialPost from '../models/SocialPost';
import { publishToSocial } from '../modules/social/social.service';

/**
 * Initializes the social media post scheduler.
 * Runs every minute to check for pending scheduled posts.
 */
export const initSocialScheduler = () => {
    console.log('🚀 Social Media Scheduler Initialized');
    
    // Run every minute: * * * * *
    cron.schedule('* * * * *', async () => {
        const now = new Date();
        
        try {
            // Find posts scheduled for now or earlier that haven't been published yet
            const pendingPosts = await SocialPost.find({
                status: 'SCHEDULED',
                scheduledDate: { $lte: now }
            });

            if (pendingPosts.length > 0) {
                console.log(`🕒 Found ${pendingPosts.length} posts ready for publishing.`);
                
                for (const post of pendingPosts) {
                    try {
                        await publishToSocial(post);
                    } catch (err) {
                        console.error(`❌ Failed to publish post ${post._id}:`, err);
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error in Social Scheduler:', error);
        }
    });
};
