import SocialPost from '../../models/SocialPost';
import SocialAccount from '../../models/SocialAccount';
import { ISocialPost } from '../../types';
import { SocialAdapterRegistry } from './adapters';

/**
 * Publishes a post to the specified social platform.
 * This is a simulation that handles all 5 platforms.
 * @param post - The social post document.
 */
export const publishToSocial = async (post: ISocialPost) => {
    console.log(`📡 Publishing post ${post._id} to ${post.platform}...`);
    
    try {
        // 1. Find the connected account for this business and platform
        const account = await SocialAccount.findOne({
            businessId: post.businessId,
            platform: post.platform
        });

        if (!account) {
            post.status = 'FAILED';
            post.error = `No connected account found for ${post.platform}`;
            await post.save();
            return;
        }

        // 2. Perform platform-specific posting logic (Registry Pattern)
        const adapter = SocialAdapterRegistry.getAdapter(post.platform);

        if (!adapter) {
            post.status = 'FAILED';
            post.error = `No real adapter implemented for ${post.platform} yet. Coming soon!`;
            await post.save();
            return;
        }

        const result = await adapter.publish(post, account);

        if (result.success && result.externalId) {
            post.status = 'PUBLISHED';
            post.platformPostIds = [...(post.platformPostIds || []), result.externalId];
            await post.save();
            console.log(`✅ Real post successfully published to ${post.platform}: ${result.externalId}`);
        } else {
            post.status = 'FAILED';
            post.error = result.error || 'Unknown API Error';
            await post.save();
            console.log(`❌ Real post failed on ${post.platform}: ${post.error}`);
        }

    } catch (error: any) {
        post.status = 'FAILED';
        post.error = `Internal Error: ${error.message}`;
        await post.save();
        throw error;
    }
};

/**
 * Simulated platform posting utility.
 * In a real application, this would use axios to call Facebook/Instagram/LinkedIn/X/YouTube APIs.
 */
async function simulatePlatformPost(post: ISocialPost, account: any) {
    // Artificial delay to simulate network latency
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulation logic for each platform
    const platformConfigs: Record<string, any> = {
        'FACEBOOK': { api: 'Facebook Graph API v19.0', media: 'enabled' },
        'INSTAGRAM': { api: 'Instagram Graph API', media: 'required' },
        'TWITTER': { api: 'X (Twitter) v2 API', media: 'limited' },
        'LINKEDIN': { api: 'LinkedIn Marketing API', media: 'enabled' },
        'YOUTUBE': { api: 'YouTube Data API v3', media: 'required' }
    };

    const config = platformConfigs[post.platform];
    const externalId = `ext_${post.platform.toLowerCase()}_${Math.random().toString(36).substring(7)}`;

    // 5% chance of simulated failure
    if (Math.random() < 0.05) {
        return { success: false, error: `${config.api} returned a 429 Rate Limit error.` };
    }

    return { success: true, externalId };
}

/**
 * Simulated OAuth process for connecting accounts.
 */
export const connectSocialAccount = async (businessId: string, platform: string) => {
    // In a real app, this would be the callback handling the code -> token exchange
    const platformNames: Record<string, string> = {
        'FACEBOOK': 'Business Page Admin',
        'INSTAGRAM': 'Marketing Professional',
        'TWITTER': '@BrandOfficial',
        'LINKEDIN': 'Brand Enterprise Page',
        'YOUTUBE': 'Brand Channel'
    };

    const newAccount = await SocialAccount.create({
        businessId,
        platform,
        platformId: `pl_${platform.toLowerCase()}_user`,
        name: platformNames[platform] || 'Connected Account',
        accessToken: `simulated_token_${Math.random()}`,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${platform}`
    });

    return newAccount;
};
