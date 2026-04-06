import axios from 'axios';
import { ISocialPost, ISocialAccount } from '../../../types';
import { SocialAdapter, PostResult } from './SocialAdapter';

export class FacebookAdapter implements SocialAdapter {
    private readonly baseUrl = 'https://graph.facebook.com/v19.0';

    /**
     * Publishes a post to a Facebook Page.
     * Uses the Page access token from the account metadata or accessToken field.
     */
    async publish(post: ISocialPost, account: ISocialAccount): Promise<PostResult> {
        try {
            // Facebook Page ID is usually stored in metadata or as the platformId
            const pageId = account.platformId;
            const accessToken = account.accessToken;

            // 1. Check if it's a photo or video post
            if (post.mediaUrls && post.mediaUrls.length > 0) {
                // For simplicity, we handle the first image
                const response = await axios.post(`${this.baseUrl}/${pageId}/photos`, {
                    url: post.mediaUrls[0],
                    message: post.content,
                    access_token: accessToken
                });

                return {
                    success: true,
                    externalId: response.data.id || response.data.post_id
                };
            }

            // 2. Regular text/feed post
            const response = await axios.post(`${this.baseUrl}/${pageId}/feed`, {
                message: post.content,
                access_token: accessToken
            });

            return {
                success: true,
                externalId: response.data.id
            };

        } catch (error: any) {
            const errorMessage = error.response?.data?.error?.message || error.message;
            console.error(`[FacebookAdapter] Error publishing post: ${errorMessage}`);
            return {
                success: false,
                error: errorMessage
            };
        }
    }
}
